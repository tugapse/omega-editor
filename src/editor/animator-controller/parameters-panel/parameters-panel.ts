import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AnimatorParameter, AnimatorParameterType } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';
import { ControllerEdits } from '../controller-edits';
import { ControllerSession } from '../controller-session';

const tr = scoped('editor.animator_controller.parameters_panel');

/**
 * A controller's parameters: name, type and the value each starts with; while the game runs,
 * the value each has now, which can be changed here to try the transitions.
 */
@Component({
  selector: 'editor-controller-parameters',
  templateUrl: './parameters-panel.html',
  styleUrls: ['../controller-panels.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ParametersPanel {
  protected readonly tr = tr;
  protected readonly session = inject(ControllerSession);
  protected readonly types: AnimatorParameterType[] = ['float', 'bool', 'trigger'];

  protected add(type: string): void {
    this.session.apply(ControllerEdits.addParameter(this.session.controller(), type as AnimatorParameterType));
  }

  protected rename(p: AnimatorParameter, event: Event): void {
    const input = event.target as HTMLInputElement;
    const next = ControllerEdits.renameParameter(this.session.controller(), p.name, input.value);
    if (next === this.session.controller()) input.value = p.name;
    this.session.apply(next);
  }

  protected setType(p: AnimatorParameter, event: Event): void {
    this.session.apply(ControllerEdits.setParameterType(this.session.controller(), p.name, (event.target as HTMLSelectElement).value as AnimatorParameterType));
  }

  protected setDefault(p: AnimatorParameter, event: Event): void {
    const input = event.target as HTMLInputElement;
    this.session.apply(ControllerEdits.setParameterDefault(this.session.controller(), p.name, p.type === 'bool' ? input.checked : input.valueAsNumber));
  }

  protected remove(p: AnimatorParameter): void {
    this.session.apply(ControllerEdits.removeParameter(this.session.controller(), p.name));
  }

  /** The value a parameter has in the running game. */
  protected liveValue(p: AnimatorParameter): number | boolean | undefined {
    return this.session.live()?.values[p.name];
  }

  protected setLive(p: AnimatorParameter, event: Event): void {
    const input = event.target as HTMLInputElement;
    this.session.setLive(p.name, p.type === 'float' ? input.valueAsNumber : input.checked);
  }

  protected fire(p: AnimatorParameter): void {
    this.session.setLive(p.name, true);
  }
}
