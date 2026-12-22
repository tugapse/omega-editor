import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ANY_STATE, AnimatorCondition, AnimatorConditionMode, AnimatorControllers } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';
import { ControllerEdits } from '../controller-edits';
import { ControllerSession } from '../controller-session';

const tr = scoped('editor.animator_controller.transition_panel');

/**
 * The selected transition: its blend time, exit time and conditions; and the other
 * transitions between the same two states (the graph draws them as one arrow).
 */
@Component({
  selector: 'editor-controller-transition',
  templateUrl: './transition-panel.html',
  styleUrls: ['../controller-panels.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransitionPanel {
  protected readonly tr = tr;
  protected readonly session = inject(ControllerSession);

  protected selected = computed(() => this.session.selectedTransition()!);
  /** Every transition between the same two states, in order. */
  protected siblings = computed(() => {
    const t = this.selected()?.transition;
    return this.session.controller().transitions.map((x, index) => ({ x, index })).filter((s) => t && s.x.from === t.from && s.x.to === t.to);
  });

  protected stateLabel(name: string): string {
    return name === ANY_STATE ? tr('label.any_state') : name;
  }

  protected modes(c: AnimatorCondition): AnimatorConditionMode[] {
    const p = this.session.controller().parameters.find((q) => q.name === c.parameter);
    return AnimatorControllers.modesFor(p?.type ?? 'float');
  }

  protected showsValue(c: AnimatorCondition): boolean {
    return c.mode === 'greater' || c.mode === 'less';
  }

  protected setDuration(event: Event): void {
    const v = (event.target as HTMLInputElement).valueAsNumber;
    this.session.apply(ControllerEdits.updateTransition(this.session.controller(), this.selected().index, { duration: Number.isFinite(v) ? v : 0 }));
  }

  protected toggleExit(event: Event): void {
    const on = (event.target as HTMLInputElement).checked;
    this.session.apply(ControllerEdits.updateTransition(this.session.controller(), this.selected().index, { exitTime: on ? 0.9 : null }));
  }

  protected setExit(event: Event): void {
    const v = (event.target as HTMLInputElement).valueAsNumber;
    this.session.apply(ControllerEdits.updateTransition(this.session.controller(), this.selected().index, { exitTime: Number.isFinite(v) ? v : 1 }));
  }

  protected addCondition(): void {
    this.session.apply(ControllerEdits.addCondition(this.session.controller(), this.selected().index));
  }

  protected updateCondition(at: number, patch: Partial<AnimatorCondition>): void {
    this.session.apply(ControllerEdits.updateCondition(this.session.controller(), this.selected().index, at, patch));
  }

  protected setParameter(at: number, event: Event): void {
    this.updateCondition(at, { parameter: (event.target as HTMLSelectElement).value });
  }

  protected setMode(at: number, event: Event): void {
    this.updateCondition(at, { mode: (event.target as HTMLSelectElement).value as AnimatorConditionMode });
  }

  protected setValue(at: number, event: Event): void {
    this.updateCondition(at, { value: (event.target as HTMLInputElement).valueAsNumber });
  }

  protected removeCondition(at: number): void {
    this.session.apply(ControllerEdits.removeCondition(this.session.controller(), this.selected().index, at));
  }

  protected select(index: number): void {
    this.session.selection.set({ kind: 'transition', index });
  }

  protected move(by: -1 | 1): void {
    const index = this.selected().index;
    const next = ControllerEdits.moveTransition(this.session.controller(), index, by);
    if (next === this.session.controller()) return;
    this.session.apply(next);
    this.session.selection.set({ kind: 'transition', index: index + by });
  }

  protected remove(): void {
    this.session.apply(ControllerEdits.removeTransition(this.session.controller(), this.selected().index));
    this.session.selection.set(null);
  }
}
