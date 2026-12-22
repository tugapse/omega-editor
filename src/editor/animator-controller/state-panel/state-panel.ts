import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ANY_STATE, AnimatorState } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';
import { ControllerEdits } from '../controller-edits';
import { ControllerSession } from '../controller-session';

const tr = scoped('editor.animator_controller.state_panel');

/** The selected state: its name, clip, speed and loop, and the transitions that leave it. */
@Component({
  selector: 'editor-controller-state',
  templateUrl: './state-panel.html',
  styleUrls: ['../controller-panels.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatePanel {
  protected readonly tr = tr;
  protected readonly session = inject(ControllerSession);

  protected state = computed(() => this.session.selectedState()!);
  /** The transitions that leave this state, with their index in the controller. */
  protected outgoing = computed(() => {
    const name = this.state()?.name;
    return this.session.controller().transitions.map((t, index) => ({ t, index })).filter((x) => x.t.from === name);
  });
  /** The states a transition from here can go to. */
  protected targets = computed(() => this.session.controller().states.map((s) => s.name).filter((n) => n !== this.state()?.name));
  /** The clips, with this state's own even if the Animator no longer has it. */
  protected clips = computed(() => {
    const clips = this.session.clips();
    const own = this.state()?.clip;
    return own && !clips.includes(own) ? [own, ...clips] : clips;
  });

  protected rename(event: Event): void {
    const input = event.target as HTMLInputElement;
    const from = this.state().name;
    const next = ControllerEdits.renameState(this.session.controller(), from, input.value);
    if (next === this.session.controller()) input.value = from;
    this.session.apply(next, { from, to: input.value.trim() });
  }

  protected update(patch: Partial<Omit<AnimatorState, 'name'>>): void {
    this.session.apply(ControllerEdits.updateState(this.session.controller(), this.state().name, patch));
  }

  protected setClip(event: Event): void {
    this.update({ clip: (event.target as HTMLSelectElement).value });
  }

  protected setSpeed(event: Event): void {
    const v = (event.target as HTMLInputElement).valueAsNumber;
    this.update({ speed: Number.isFinite(v) ? v : 1 });
  }

  protected setLoop(event: Event): void {
    this.update({ loop: (event.target as HTMLInputElement).checked });
  }

  protected makeDefault(): void {
    this.session.apply(ControllerEdits.setDefault(this.session.controller(), this.state().name));
  }

  /** Adds a transition from this state (or from any state) to the one chosen. */
  protected addTransition(event: Event, fromAny = false): void {
    const select = event.target as HTMLSelectElement;
    const to = select.value;
    select.value = '';
    if (!to) return;
    const next = ControllerEdits.addTransition(this.session.controller(), fromAny ? ANY_STATE : this.state().name, to);
    this.session.apply(next);
    this.session.selection.set({ kind: 'transition', index: next.transitions.length - 1 });
  }

  protected openTransition(index: number): void {
    this.session.selection.set({ kind: 'transition', index });
  }

  protected remove(): void {
    this.session.apply(ControllerEdits.removeState(this.session.controller(), this.state().name));
    this.session.selection.set(null);
  }
}
