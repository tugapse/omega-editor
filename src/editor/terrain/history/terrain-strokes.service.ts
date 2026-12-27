import { inject, Injectable } from '@angular/core';
import { Scene, SceneEntity, TerrainBehaviour } from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';
import { EntityEditsService } from '@editor/scene/history/entity-edits.service';
import { HistoryEntry, SceneHistoryService } from '@editor/scene/history/scene-history.service';
import { SceneTreeService } from '@editor/scene/tree/scene-tree.service';
import { TerrainLock } from '@editor/terrain/jobs/terrain-lock';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.scene_history');

/** Strokes a terrain keeps: as many steps as the scene does, or fewer when each may copy a lot of ground. */
const LARGE = 64 * 129 * 129, KEPT_WHEN_LARGE = 24;

/**
 * Puts the strokes of the terrains (sculpting, painting, caves, generating) in
 * the scene's history, in order with everything else. The terrain keeps what
 * each one changed; the scene's history only says when to take it back.
 */
@Injectable({ providedIn: 'root' })
export class TerrainStrokesService {
  private readonly editor = inject(EditorService);
  private readonly history = inject(SceneHistoryService);
  private readonly edits = inject(EntityEditsService);
  private readonly tree = inject(SceneTreeService);

  private scene: Scene | null = null;
  /** The terrains of the scene by their entity, to know one that was made anew. */
  private known = new Map<string, TerrainBehaviour>();
  private stops: (() => void)[] = [];

  start(): void {
    this.stop();
    const find = () => this.find();
    // A stroke starts with one of these.
    for (const name of ['pointerdown', 'keydown']) {
      window.addEventListener(name, find, true);
      this.stops.push(() => window.removeEventListener(name, find, true));
    }
    const updated = this.editor.onSceneUpdated.subscribe(find);
    this.stops.push(() => updated.unsubscribe(), this.history.beforeStep(find), this.history.waitWhile(() => this.busy));
  }

  stop(): void {
    this.stops.forEach((stop) => stop());
    this.stops = [];
    this.known.clear();
  }

  /** A stroke or a long job is still changing the ground. */
  private get busy(): boolean {
    return [...this.known.values()].some((t) => TerrainLock.isBusy(t) || t.history.isOpen);
  }

  private find(): void {
    const scene = this.editor.scene ?? null;
    if (scene !== this.scene) this.known.clear();
    this.scene = scene;
    for (const entity of scene?.objects ?? []) {
      const terrain = entity.getBehaviour(TerrainBehaviour), was = this.known.get(entity.uuid);
      if (!terrain || terrain === was) continue;
      // Deleted and brought back: the strokes in the history are of the one it was.
      if (was && (this.history.canUndo() || this.history.canRedo())) terrain.takeOver(was);
      this.known.set(entity.uuid, terrain);
      const { history, grid } = terrain;
      history.limit = grid.count * (grid.settings.resolution + 1) ** 2 > LARGE ? KEPT_WHEN_LARGE : SceneHistoryService.LIMIT;
      history.onRecorded = () => this.record(entity.uuid, entity.name);
    }
  }

  private record(uuid: string, name: string): void {
    // What the same gesture did to the entity (a terrain dropped by another is moved, and then joined to it).
    const same = this.edits.flush();
    const entry: HistoryEntry = { label: tr('label.ground', { name }), undo: () => this.step(uuid, 'undo'), redo: () => this.step(uuid, 'redo') };
    if (same) this.history.extendLast(entry);
    else this.history.record(entry);
  }

  private step(uuid: string, way: 'undo' | 'redo'): void {
    const { scene } = this.editor, entity = scene.getEntitieByUuid(uuid) as SceneEntity | undefined;
    if (!entity?.getBehaviour(TerrainBehaviour)?.[way]()) throw new Error('[scene history] The terrain no longer has this stroke.');
    // What was changed back is what is looked at.
    if (!this.edits.isSelected(entity)) this.tree.onEntitySelected.emit(entity);
    this.editor.terrainHistoryChanged.emit();
    this.editor.onSceneUpdated.emit(scene);
  }
}
