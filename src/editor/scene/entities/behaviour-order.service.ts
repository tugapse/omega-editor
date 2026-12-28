import { inject, Injectable } from '@angular/core';
import { EntityBehaviour } from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';
import { SceneHistoryService } from '@editor/scene/history/scene-history.service';
import { scoped } from '../../../i18n/i18n';
import { isTerrainPart } from './terrain-parts';

const tr = scoped('editor.scene_tree');

/** Up (-1) or down (1) in the inspector. */
export type MoveStep = -1 | 1;

/** The order of an entity's behaviours: how the inspector lists them, and the order they run in. */
@Injectable({ providedIn: 'root' })
export class BehaviourOrderService {
  private readonly editor = inject(EditorService);
  private readonly history = inject(SceneHistoryService);

  /** Whether the inspector shows another behaviour on that side. */
  canMove(behaviour: EntityBehaviour, step: MoveStep): boolean {
    return !!this.beside(behaviour, step);
  }

  /**
   * Moves a behaviour past the one shown above or below it. It can be undone.
   * @param name What the inspector calls it.
   */
  move(behaviour: EntityBehaviour, step: MoveStep, name: string): void {
    const entity = behaviour.parent, other = this.beside(behaviour, step);
    if (!entity || !other) return;
    const before = entity.behaviours.map((b) => b.uuid);
    const after = before.filter((id) => id !== behaviour.uuid);
    after.splice(after.indexOf(other.uuid) + (step > 0 ? 1 : 0), 0, behaviour.uuid);
    this.arrange(entity.uuid, after);
    this.history.record({
      label: tr('label.history_move_behaviour', { name }),
      undo: () => this.arrange(entity.uuid, before),
      redo: () => this.arrange(entity.uuid, after),
    });
  }

  /** The next behaviour shown on a side: a terrain's parts have no panel of their own. */
  private beside(behaviour: EntityBehaviour, step: MoveStep): EntityBehaviour | undefined {
    const entity = behaviour.parent;
    const shown = entity?.behaviours.filter((b) => b === behaviour || !isTerrainPart(entity, b)) ?? [];
    return shown[shown.indexOf(behaviour) + step];
  }

  /** Puts an entity's behaviours in an order, by id: undoing other steps builds entities anew. */
  private arrange(entityId: string, order: readonly string[]): void {
    const entity = this.editor.scene?.objects.find((e) => e.uuid === entityId);
    if (!entity) return;
    const place = (b: EntityBehaviour) => (order.includes(b.uuid) ? order.indexOf(b.uuid) : order.length);
    entity.behaviours.sort((a, b) => place(a) - place(b));
    this.editor.onSceneUpdated.emit(this.editor.scene);
  }
}
