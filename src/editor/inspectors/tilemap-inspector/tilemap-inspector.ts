import { ChangeDetectionStrategy, Component, inject, Input, OnDestroy } from '@angular/core';
import { TilemapBehaviour } from 'omega-game-engine';
import { NgStyle } from '@angular/common';
import { BehaviourPanel } from '@editor/inspectors/behaviour-panel/behaviour-panel';
import { TextureSlot } from '@editor/inspectors/texture-slot/texture-slot';
import { TextureChoice } from '@editor/assets/texture-refs';
import { EditorResourceLoader } from '@editor/assets/editor-resource-loader.service';
import { EditorService } from '@editor/core/editor.service';
import { SceneHistoryService } from '@editor/scene/history/scene-history.service';
import { scoped } from '../../../i18n/i18n';
import { SettingSections } from '../settings/setting-sections/setting-sections';
import { TILEMAP_SECTIONS } from './tilemap-fields';
import { TilemapTarget } from './tilemap-target';
import { TilePalette } from './tile-palette';

const tr = scoped('editor.inspectors.tilemap_inspector');

/** A tilemap's inspector: its tile set, a palette to pick tiles from, the brush, and the grid. */
@Component({
  selector: 'editor-tilemap-inspector',
  imports: [BehaviourPanel, SettingSections, TextureSlot, NgStyle],
  templateUrl: './tilemap-inspector.html',
  styleUrls: ['../settings/settings.scss', './tilemap-inspector.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TilemapInspector implements OnDestroy {
  protected readonly tr = tr;
  protected readonly sections = TILEMAP_SECTIONS;
  protected target!: TilemapTarget;
  protected tile = 0;
  protected erase = false;

  private readonly editor = inject(EditorService);
  private readonly history = inject(SceneHistoryService);
  private readonly resources = inject(EditorResourceLoader);

  @Input({ required: true }) set tilemap(tilemap: TilemapBehaviour) {
    if (this.target && this.target.behaviour !== tilemap) this.stopPainting();
    this.target = new TilemapTarget(tilemap);
  }

  protected get map(): TilemapBehaviour {
    return this.target.behaviour;
  }

  protected get painting(): boolean {
    return this.editor.tilePaint.value?.tilemap === this.map;
  }

  protected get tiles(): number[] {
    return Array.from({ length: TilePalette.count(this.map.columns, this.map.rows) }, (_, i) => i);
  }

  protected tileStyle(index: number): Record<string, string> {
    const url = this.map.tilesetUri ? this.resources.previewUrl(this.map.tilesetUri) : null;
    return url ? TilePalette.style(url, this.map.columns, this.map.rows, index) : {};
  }

  protected setTileset(choice: TextureChoice | null): void {
    this.target.set('tilesetUri', choice?.uri ?? '');
  }

  protected pick(index: number): void {
    this.tile = index;
    this.erase = false;
    this.startPainting();
  }

  protected togglePainting(): void {
    if (this.painting) this.stopPainting();
    else this.startPainting();
  }

  protected toggleErase(): void {
    this.erase = !this.erase;
    if (this.painting) this.startPainting();
  }

  protected clear(): void {
    const before = [...this.map.grid.tiles];
    this.map.grid.tiles.fill(-1);
    this.map.refresh();
    this.record(before, [...this.map.grid.tiles], tr('label.history_clear'));
  }

  private startPainting(): void {
    // One brush at a time: the terrain's and the shape points' stop.
    if (this.editor.terrainTool.value) this.editor.terrainTool.next(null);
    if (this.editor.shapeEdit.value) this.editor.shapeEdit.next(null);
    this.editor.tilePaint.next({
      tilemap: this.map,
      tile: this.tile,
      erase: this.erase,
      record: (before, after) => this.record(before, after, tr('label.history_paint')),
    });
  }

  private stopPainting(): void {
    if (this.painting) this.editor.tilePaint.next(null);
  }

  private record(before: number[], after: number[], label: string): void {
    const uuid = this.map.parent?.uuid;
    if (!uuid) return;
    const set = (tiles: number[]) => {
      const scene = this.editor.scene;
      const map = scene?.getEntitieByUuid(uuid)?.getBehaviour(TilemapBehaviour);
      if (!map || map.grid.tiles.length !== tiles.length) return;
      map.grid.tiles = [...tiles];
      map.refresh();
      this.editor.onSceneUpdated.emit(scene!);
    };
    this.history.record({ label, undo: () => set(before), redo: () => set(after) });
    if (this.editor.scene) this.editor.onSceneUpdated.emit(this.editor.scene);
  }

  ngOnDestroy(): void {
    this.stopPainting();
  }
}
