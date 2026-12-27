import { EventEmitter, inject, Injectable } from '@angular/core';
import { Scene, SceneEntity } from 'omega-game-engine';
import { AnimationPreviewService } from '@editor/animation/preview/animation-preview.service';
import { EditorHostService } from '@editor/core/editor-host.service';
import { EditorService } from '@editor/core/editor.service';
import { SceneTreeMenuService } from '@editor/scene/tree/scene-tree-menu.service';
import { SceneTreeService } from '@editor/scene/tree/scene-tree.service';
import { scoped } from '../../../i18n/i18n';
import { EntityRestorer } from './entity-restorer';
import { EntityState, EntityStates } from './entity-state';
import { FieldTyping } from './field-typing';
import { HistoryEntry, SceneHistoryService } from './scene-history.service';

const tr = scoped('editor.scene_history');

/** After what may have been an edit, how long until it is looked for (ms); longer while typing, so a number is one step. */
const SOON = 200, TYPING = 700;

/** A step this service recorded, that more typing in the same field makes longer. */
interface Step {
  entry: HistoryEntry;
  field: Element | null;
  before: EntityState[];
  after: EntityState[];
}

/**
 * Makes what is done to the selected entities undoable, wherever it is done:
 * a gizmo, or any field of any inspector. It keeps how they are when a
 * gesture starts (a press, a key), and records a step if they are not the
 * same when it ends. What has steps of its own (tiles, a terrain's strokes, the
 * tree) is left to them.
 */
@Injectable({ providedIn: 'root' })
export class EntityEditsService {
  private readonly editor = inject(EditorService);
  private readonly history = inject(SceneHistoryService);
  private readonly menu = inject(SceneTreeMenuService);
  private readonly tree = inject(SceneTreeService);
  private readonly host = inject(EditorHostService);
  private readonly animation = inject(AnimationPreviewService);

  /** An entity was put back in a way that an inspector does not see by itself. */
  readonly restored = new EventEmitter<SceneEntity>();

  /** How the selected ones were when the gesture started; null: nothing is going on. */
  private before: EntityState[] | null = null;
  /** The history then: when it has moved on, the change has its own step. */
  private version = 0;
  private last: Step | null = null;
  /** What was last picked: the scene itself is not among the tree's selected entities. */
  private picked: SceneEntity | null = null;
  private pressed = false;
  /** Something said it was an edit: entities that run in the editor change by themselves too. */
  private edited = false;
  private timer = 0;
  private stops: (() => void)[] = [];

  /** Starts listening to the page. */
  start(): void {
    this.stop();
    const on = (names: string, run: (event: Event) => void) => {
      for (const name of names.split(' ')) {
        window.addEventListener(name, run, true);
        this.stops.push(() => window.removeEventListener(name, run, true));
      }
    };
    this.stops.push(FieldTyping.watch());
    on('pointerdown', () => {
      this.begin();
      this.last = null;
      this.pressed = true;
    });
    on('pointerup pointercancel dragend drop', () => {
      this.pressed = false;
      this.soon(SOON);
    });
    // A key in the middle of an edit is part of it.
    on('keydown', () => {
      if (!this.timer && !this.pressed) this.begin();
    });
    on('keyup', () => this.soon(FieldTyping.active ? TYPING : SOON));
    on('input', () => {
      this.edited = true;
      this.soon(FieldTyping.active ? TYPING : SOON);
    });
    // Enter, or another field: the next thing typed is another step.
    on('change', () => {
      this.edited = true;
      this.soon(SOON, () => (this.last = null));
    });
    const edited = [this.editor.sceneEdited, this.editor.onSceneUpdated].map((e) => (e as EventEmitter<unknown>).subscribe(() => {
      this.edited = true;
      this.soon(SOON);
    }));
    const picked = this.tree.onEntitySelected.subscribe((entity) => {
      this.picked = entity ?? null;
      queueMicrotask(() => {
        if (this.before) this.begin();
      });
    });
    this.stops.push(...[...edited, picked].map((s) => () => s.unsubscribe()), this.history.beforeStep(() => this.settle()));
  }

  stop(): void {
    this.stops.forEach((stop) => stop());
    this.stops = [];
    this.rest();
  }

  /** Looks now for an edit still to be recorded, such as right before undoing. */
  settle(): void {
    this.look();
    this.rest();
  }

  /** Records now what the gesture has done so far. @returns The step, if there was anything. */
  flush(): HistoryEntry | null {
    const { last } = this.history;
    this.edited = true;
    this.settle();
    return this.history.last === last ? null : this.history.last;
  }

  isSelected(entity: SceneEntity): boolean {
    return this.selected().includes(entity);
  }

  private rest(): void {
    clearTimeout(this.timer);
    this.timer = 0;
    this.before = null;
  }

  private begin(): void {
    this.look();
    this.before = this.read();
    this.edited = false;
    this.version = this.history.version();
  }

  private soon(wait: number, then?: () => void): void {
    if (!this.before) return;
    clearTimeout(this.timer);
    this.timer = window.setTimeout(() => {
      this.timer = 0;
      if (!this.pressed) this.look();
      then?.();
    }, wait);
  }

  private selected(): SceneEntity[] {
    const scene = this.editor.scene as unknown as SceneEntity;
    return this.picked && this.picked === scene ? [scene] : this.menu.selectedEntities().filter((e) => !!e);
  }

  /** What is selected, as it is without the clip shown in the Animation panel. */
  private read(): EntityState[] | null {
    if (this.host.host?.playing || !this.editor.scene) return null;
    const entities = this.selected();
    return entities.length ? this.animation.atRest(() => entities.map((e) => EntityStates.of(e))) : null;
  }

  private look(): void {
    clearTimeout(this.timer);
    this.timer = 0;
    const { before } = this, scene = this.editor.scene;
    if (!before || !scene) return;
    if (this.host.host?.playing || this.history.version() !== this.version) {
      this.before = null;
      return;
    }
    const entities = before.map((s) => this.find(scene, s.uuid));
    // Gone in the meantime: whoever took them out knows how to bring them back.
    if (entities.some((e) => !e)) return this.rest();
    if (!this.edited && entities.some((e) => e!.updateInEditor)) return;
    const after = this.animation.atRest(() => entities.map((e) => EntityStates.of(e!)));
    if (after.every((state, i) => EntityStates.same(state, before[i]))) return;
    this.record(before, after, entities as SceneEntity[]);
    this.before = after;
    this.version = this.history.version();
  }

  private record(before: EntityState[], after: EntityState[], entities: SceneEntity[]): void {
    const { last } = this, field = FieldTyping.field;
    if (last && field && last.field === field && this.history.last === last.entry && last.after.every((s, i) => s.uuid === after[i]?.uuid) && last.after.length === after.length) {
      last.after = after;
      return;
    }
    const step: Step = { field, before, after, entry: { label: EntityEditsService.label(before, after, entities), undo: () => this.apply(step.before), redo: () => this.apply(step.after) } };
    this.last = step;
    this.history.record(step.entry);
  }

  private static label(before: EntityState[], after: EntityState[], entities: SceneEntity[]): string {
    const changed = after.flatMap((s, i) => (EntityStates.same(s, before[i]) ? [] : [i]));
    if (changed.length > 1) return tr('label.change_many', { count: changed.length });
    const [i] = changed, a = before[i], b = after[i], { name } = entities[i];
    const elsewhere = a.ownLook !== b.ownLook || !a.behaviours.every((one, n) => EntityStates.sameBehaviour(one, b.behaviours[n]));
    const parts = (['position', 'rotation', 'scale'] as const).filter((part) => !EntityStates.sameNumbers(a[part], b[part]));
    if (elsewhere || parts.length !== 1) return tr('label.change', { name });
    return { position: tr('label.move', { name }), rotation: tr('label.rotate', { name }), scale: tr('label.scale', { name }) }[parts[0]];
  }

  private apply(states: EntityState[]): void {
    const { scene, gl } = this.editor, restorer = new EntityRestorer(gl, scene);
    const found = states.map((s) => this.find(scene, s.uuid));
    if (found.some((e) => !e)) throw new Error('[scene history] An entity is gone.');
    const anew = this.animation.atRest(() => found.filter((e, i) => restorer.restore(e!, states[i])));
    // What was changed back is what is looked at.
    if (!found.some((e) => this.isSelected(e!))) this.tree.onEntitySelected.emit(found[0]!);
    for (const entity of anew) this.restored.emit(entity!);
    if (states.some((s) => s.behaviours.some((b) => b.ground))) this.editor.terrainHistoryChanged.emit();
    this.editor.requestCanvasResize();
    this.editor.onSceneUpdated.emit(scene);
    this.rest();
  }

  private find(scene: Scene, uuid: string): SceneEntity | undefined {
    return scene.uuid === uuid ? (scene as unknown as SceneEntity) : scene.getEntitieByUuid(uuid) ?? undefined;
  }
}
