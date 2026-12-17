import { ChangeDetectionStrategy, ChangeDetectorRef, Component } from '@angular/core';
import { exportHeightmap, heightmapToRaw, heightmapToRgba, importHeightmap, smoothHeightmap } from 'omega-game-engine';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { TerrainInspectorStateService } from '../../terrain-inspector.state';
import { tr } from '../../terrain-inspector.utils';
import { heightmapSources, HeightmapTerrain } from '@editor/terrain/heightmap/heightmap-terrain';
import { HeightmapFileService } from '@editor/terrain/heightmap/heightmap-file.service';
import { TerrainFactory } from '@editor/terrain/creation/terrain-factory';
import { FileDownloadService } from 'src/shared/file-download.service';

/**
 * Heightmap import/apply and PNG/R16 export section inside the Sculpt tab.
 * @component
 */
@Component({
  selector: 'editor-terrain-heightmap-section',
  templateUrl: './terrain-heightmap-section.html',
  styleUrl: './terrain-heightmap-section.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainHeightmapSection {
  protected readonly tr = tr;

  /**
   * @param state The service managing the state of the terrain inspector.
   * @param confirmation The service used for displaying confirmation dialogs.
   * @param cdr The ChangeDetectorRef used to manually trigger change detection.
   * @param files Reads heightmap files.
   * @param downloads Saves the exported heightmap.
   */
  constructor(
    protected readonly state: TerrainInspectorStateService,
    private readonly confirmation: ConfirmationService,
    private readonly cdr: ChangeDetectorRef,
    private readonly files: HeightmapFileService,
    private readonly downloads: FileDownloadService,
  ) {}

  /**
   * Calculates the planned terrain based on the current heightmap and options.
   * @returns {any | null} The planned heightmap terrain or null if no heightmap is loaded.
   */
  get hmPlan() {
    return this.state.heightmap ? HeightmapTerrain.plan(this.state.heightmap.map, this.state.hmOptions) : null;
  }

  /**
   * Loads a heightmap file selected by the user.
   * @param e The event triggered by the file input change.
   * @returns {Promise<void>} A promise that resolves when loading is complete.
   */
  async loadHeightmap(e: Event): Promise<void> {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    try {
      this.state.heightmap = await this.files.load(file);
      this.state.hmOptions = HeightmapTerrain.defaults(this.state.heightmap);
      this.state.hmError = '';
    } catch (err) {
      this.state.heightmap = undefined;
      this.state.hmError = tr('error.heightmap_read_fail');
      console.error('[terrain] The heightmap could not be read.', err);
    }
    this.cdr.detectChanges();
  }

  /**
   * Sets a specific heightmap option (width, minHeight, or maxHeight) based on input value.
   * @param key The key of the option to set ('width', 'minHeight', or 'maxHeight').
   * @param e The event triggered by the input change.
   */
  setHm(key: 'width' | 'minHeight' | 'maxHeight', e: Event): void {
    this.state.hmOptions = { ...this.state.hmOptions, [key]: Number((e.target as HTMLInputElement).value) };
  }

  /**
   * Toggles the smoothing option for the heightmap application.
   */
  toggleHmSmooth(): void {
    this.state.hmOptions = { ...this.state.hmOptions, smooth: !this.state.hmOptions.smooth };
  }

  /**
   * Creates a new terrain instance from the loaded heightmap, replacing existing terrain, caves, and undo history.
   */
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
      TerrainFactory.rebuild(this.state.terrain, HeightmapTerrain.grid(loaded, options));
      heightmapSources.set(this.state.terrain, { loaded, options });
      this.state.notifySceneUpdated();
      this.cdr.detectChanges();
    });
  }

  /**
   * Applies the loaded heightmap to the current terrain by applying a stroke operation.
   * @returns {void}
   */
  applyHeightmap(): void {
    const loaded = this.state.heightmap;
    if (!loaded) return;
    const terrain = this.state.terrain;
    terrain.beginStroke('heights');
    for (const c of terrain.grid.all()) terrain.history.save(c);
    importHeightmap(terrain.grid, this.state.hmOptions.smooth ? smoothHeightmap(loaded.map) : loaded.map);
    terrain.endStroke();
  }

  /**
   * Exports the current terrain heightmap as a PNG image.
   * @returns {void}
   */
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
    c.toBlob((b) => b && this.downloads.save(b, 'terrain.png'));
  }

  /**
   * Exports the current terrain heightmap as a raw R16 data file.
   * @returns {void}
   */
  exportRaw(): void {
    const map = exportHeightmap(this.state.terrain.grid);
    if (map) {
      this.downloads.save(new Blob([heightmapToRaw(map) as BlobPart]), `terrain-${map.width}x${map.height}.r16`);
    }
  }
}