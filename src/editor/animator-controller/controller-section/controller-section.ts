import { ChangeDetectionStrategy, Component, inject, Input, signal } from '@angular/core';
import { Animator, AnimatorControllers } from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';
import { WindowService } from '@editor/shell/window/window.service';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { scoped } from '../../../i18n/i18n';
import { AnimatorControllerWindow } from '../controller-window/controller-window';

const tr = scoped('editor.animator_controller.controller_section');

/**
 * The Animator inspector's controller part: make one from the clips, open it, or take it away.
 */
@Component({
  selector: 'editor-animator-controller-section',
  templateUrl: './controller-section.html',
  styleUrls: ['../controller-panels.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class AnimatorControllerSection {
  protected readonly tr = tr;
  private editor = inject(EditorService);
  private windows = inject(WindowService);
  private confirmation = inject(ConfirmationService);

  protected animator!: Animator;
  /** "3 states · 4 transitions · 2 parameters", or empty without a controller. */
  protected summary = signal('');

  @Input({ required: true }) set behaviour(animator: Animator) {
    this.animator = animator;
    this.refresh();
  }

  /** Makes a controller with a state for each clip, and opens it. */
  create(): void {
    const names = this.animator.clipList.length ? this.animator.clipList.map((c) => c.name) : this.animator.clipNames.filter((n) => n);
    this.animator.useController(AnimatorControllers.fromClips(names));
    this.changed();
    this.edit();
  }

  edit(): void {
    AnimatorControllerWindow.open(this.windows, this.animator.uuid, this.animator.parent?.name ?? '');
  }

  async remove(): Promise<void> {
    if (!(await this.confirmation.confirmAction(tr('question.remove_controller')))) return;
    this.animator.useController(null);
    this.changed();
  }

  private changed(): void {
    this.refresh();
    this.editor.onSceneUpdated.emit(this.editor.scene);
  }

  private refresh(): void {
    const c = this.animator.controller;
    this.summary.set(c ? tr('info.summary', { states: c.states.length, transitions: c.transitions.length, parameters: c.parameters.length }) : '');
  }
}
