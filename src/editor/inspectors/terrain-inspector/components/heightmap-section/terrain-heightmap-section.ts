import { ChangeDetectionStrategy, ChangeDetectorRef, Component } from '@angular/core';
import {
  defaultHeightmapOptions, heightmapGrid, heightmapSources, loadHeightmapFile,
  planHeightmapTerrain, rebuildTerrain,
} from '@editor/scene/terrain-factory';
import { exportHeightmap, heightmapToRaw, heightmapToRgba, importHeightmap, smoothHeightmap } from 'omega-game-engine';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { TerrainInspectorStateService } from '../../terrain-inspector.state';
import { downloadBlob, tr } from '../../terrain-inspector.utils';

/** Heightmap import/apply and PNG/R16 export section inside the Sculpt tab. */
@Component({
  selector: 'editor-terrain-heightmap-section',
  templateUrl: './terrain-heightmap-section.html',
  styleUrl: './terrain-heightmap-section.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainHeightmapSection {
  protected readonly tr = tr;

  constructor(
    protected readonly state: TerrainInspectorStateService,
    private readonly confirmation: ConfirmationService,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  get hmPlan() {
    return this.state.heightmap ? planHeightmapTerrain(this.state.heightmap.map, this.state.hmOptions) : null;
  }

  async loadHeightmap(e: Event): Promise<void> {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    try {
      this.state.heightmap = await loadHeightmapFile(file);
      this.state.hmOptions = defaultHeightmapOptions(this.state.heightmap);
      this.state.hmError = '';
    } catch (err) {
      this.state.heightmap = undefined;
      this.state.hmError = tr('error.heightmap_read_fail');
      console.error('[terrain] The heightmap could not be read.', err);
    }
    this.cdr.detectChanges();
  }

  setHm(key: 'width' | 'minHeight' | 'maxHeight', e: Event): void {
    this.state.hmOptions = { ...this.state.hmOptions, [key]: Number((e.target as HTMLInputElement).value) };
  }

  toggleHmSmooth(): void {
    this.state.hmOptions = { ...this.state.hmOptions, smooth: !this.state.hmOptions.smooth };
  }

  /** New blocks sized to the image: replaces the ground, its caves and the undo history. */
  createFromHeightmap(): void {
    const loaded = this.state.heightmap;
    if (!loaded) return;
    this.confirmation.confirm({
      title: tr('dialog.create_terrain_title'),
      message: tr('dialog.create_terrain_message'),
      confirmText: tr('cave.create'),
      cancelText: tr('dialog.delete_cancel'),
    }).subscribe((ok) => {
      if (!ok) return;
      const options = { ...this.state.hmOptions };
      rebuildTerrain(this.state.terrain, heightmapGrid(loaded, options));
      heightmapSources.set(this.state.terrain, { loaded, options });
      this.state.notifySceneUpdated();
      this.cdr.detectChanges();
    });
  }

  /** Stretches the image over the blocks there are, within the terrain's height range (one undo step). */
  applyHeightmap(): void {
    const loaded = this.state.heightmap;
    if (!loaded) return;
    const terrain = this.state.terrain;
    terrain.beginStroke('heights');
    for (const c of terrain.grid.all()) terrain.history.save(c);
    importHeightmap(terrain.grid, this.state.hmOptions.smooth ? smoothHeightmap(loaded.map) : loaded.map);
    terrain.endStroke();
  }

  exportPng(): void {
    const map = exportHeightmap(this.state.terrain.grid);
    if (!map) return;
    const c = document.createElement('canvas');
    c.width = map.width;
    c.height = map.height;
    c.getContext('2d')!.putImageData(
      new ImageData(heightmapToRgba(map) as Uint8ClampedArray<ArrayBuffer>, map.width, map.height),
      0,
      0,
    );
    c.toBlob((b) => b && downloadBlob(b, 'terrain.png'));
  }

  exportRaw(): void {
    const map = exportHeightmap(this.state.terrain.grid);
    if (map) {
      downloadBlob(new Blob([heightmapToRaw(map) as BlobPart]), `terrain-${map.width}x${map.height}.r16`);
    }
  }
}
