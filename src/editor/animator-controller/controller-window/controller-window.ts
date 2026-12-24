import { AfterViewInit, ChangeDetectionStrategy, Component, inject, input, OnInit, ViewChild } from '@angular/core';
import { WindowService } from '@editor/shell/window/window.service';
import { scoped } from '../../../i18n/i18n';
import { ControllerEdits } from '../controller-edits';
import { ControllerGraph } from '../controller-graph/controller-graph';
import { ControllerSession } from '../controller-session';
import { ParametersPanel } from '../parameters-panel/parameters-panel';
import { StatePanel } from '../state-panel/state-panel';
import { TransitionPanel } from '../transition-panel/transition-panel';

const tr = scoped('editor.animator_controller.controller_window');

/**
 * Edits an Animator's controller: parameters on the left, the graph of states and transitions
 * in the middle, what is selected on the right. Edits go to the Animator at once.
 */
@Component({
  selector: 'editor-animator-controller-window',
  imports: [ControllerGraph, ParametersPanel, StatePanel, TransitionPanel],
  templateUrl: './controller-window.html',
  styleUrls: ['../controller-panels.scss', './controller-window.scss'],
  providers: [ControllerSession],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnimatorControllerWindow implements OnInit, AfterViewInit {
  protected readonly tr = tr;
  protected readonly session = inject(ControllerSession);

  /** The uuid of the Animator whose controller this edits. */
  readonly animatorId = input.required<string>();

  @ViewChild(ControllerGraph) private graph?: ControllerGraph;

  /** Opens the controller of an Animator, or brings its window to the front. */
  static open(windows: WindowService, animatorId: string, entityName: string): void {
    windows.openOnceWhere(
      { component: AnimatorControllerWindow, kind: 'animator-controller', title: tr('title.window', { name: entityName }), iconName: 'fa-diagram-project', footer: entityName, inputs: { animatorId } },
      (w) => w.component === AnimatorControllerWindow && w.inputs?.['animatorId'] === animatorId,
    );
  }

  ngOnInit(): void {
    this.session.open(this.animatorId());
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.graph?.center(), 50);
  }

  /** Adds a state for a clip in the middle of the view. */
  protected addState(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const clip = select.value;
    select.value = '';
    if (!clip) return;
    const at = this.graph?.viewCenter() ?? { x: 0, y: 0 };
    const next = ControllerEdits.addState(this.session.controller(), clip, at);
    this.session.apply(next);
    this.session.selection.set({ kind: 'state', name: next.states[next.states.length - 1].name });
  }

  protected center(): void {
    this.graph?.center();
  }
}
