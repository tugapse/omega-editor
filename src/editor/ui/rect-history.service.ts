import { inject, Injectable } from '@angular/core';
import { SceneEntity, UiRect } from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';
import { SceneHistoryService } from '@editor/scene/history/scene-history.service';
import { scoped } from '../../i18n/i18n';

const tr = scoped('editor.ui_stage');

/** A rectangle as it was. */
export type RectState = Pick<UiRect, 'anchorMin' | 'anchorMax' | 'pivot' | 'position' | 'size'>;

/** Undo and redo of where interface elements are. */
@Injectable({ providedIn: 'root' })
export class RectHistoryService {
  private readonly history = inject(SceneHistoryService);
  private readonly editor = inject(EditorService);

  /** A copy of where an element is. */
  static stateOf(rect: UiRect): RectState {
    const { anchorMin, anchorMax, pivot, position, size } = rect;
    return { anchorMin: { ...anchorMin }, anchorMax: { ...anchorMax }, pivot: { ...pivot }, position: { ...position }, size: { ...size } };
  }

  /**
   * Notes that an element was moved, if it was.
   * @param entity The element.
   * @param before Where it was.
   */
  moved(entity: SceneEntity, before: RectState): void {
    const rect = entity.getBehaviour(UiRect), { uuid } = entity;
    if (!rect) return;
    const after = RectHistoryService.stateOf(rect);
    if (JSON.stringify(after) === JSON.stringify(before)) return;
    const set = (state: RectState) => {
      const now = this.editor.scene?.getEntitieByUuid(uuid)?.getBehaviour(UiRect);
      if (!now) throw new Error(`[scene history] Entity ${uuid} is gone.`);
      Object.assign(now, structuredClone(state));
    };
    this.history.record({ label: tr('label.history_move', { name: entity.name }), undo: () => set(before), redo: () => set(after) });
  }

  /** Changes a rectangle as one step of the history. */
  change(entity: SceneEntity, edit: (rect: UiRect) => void): void {
    const rect = entity.getBehaviour(UiRect);
    if (!rect) return;
    const before = RectHistoryService.stateOf(rect);
    edit(rect);
    this.moved(entity, before);
  }
}
