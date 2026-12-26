import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { InputActionDefinition } from 'omega-game-engine';
import { ToastService } from '@editor/shell/toast/toast.service';
import { InputBinding } from 'src/runtime/input-settings';
import { scoped } from '../../../../i18n/i18n';
import { BindingRow } from '../binding-row/binding-row';
import { CaptureButton } from '../capture-button/capture-button';
import { ControllerMonitor } from '../controller-monitor';
import { BINDING_CHOICES, InputEdits } from '../input-edits';
import { InputSettingsState } from '../input-settings-state';

const tr = scoped('editor.project.input_settings');

/** An action of a map: its name, how a script reads it, and every way of doing it. */
@Component({
  selector: 'editor-input-action',
  imports: [BindingRow, CaptureButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './action-row.html',
  styleUrls: ['../../../inspectors/settings/settings.scss', './action-row.scss'],
})
export class ActionRow {
  protected readonly tr = tr;
  private readonly state = inject(InputSettingsState);
  private readonly monitor = inject(ControllerMonitor);
  private readonly toast = inject(ToastService);

  readonly map = input.required<string>();
  readonly index = input.required<number>();
  readonly action = input.required<InputActionDefinition>();

  protected readonly bindings = computed(() => this.action().bindings as InputBinding[]);
  protected readonly choices = computed(() => BINDING_CHOICES[this.action().type]);
  protected readonly icon = computed(() => ({ button: 'fa-circle-dot', axis: 'fa-left-right', vector2: 'fa-up-down-left-right' })[this.action().type]);
  /** A controller is doing it now. */
  protected readonly active = computed(() => this.monitor.does(this.action()));
  /** What a script writes to read it. */
  protected readonly code = computed(() => {
    const read = { button: 'isActionPressed', axis: 'getAxis', vector2: 'getVector2' }[this.action().type];
    return `Input.${read}(${JSON.stringify(this.action().name).replace(/^"|"$/g, "'")})`;
  });

  protected rename(event: Event): void {
    const box = event.target as HTMLInputElement;
    if (!this.state.set(InputEdits.renameAction(this.state.config(), this.map(), this.index(), box.value))) box.value = this.action().name;
  }

  protected remove(): void {
    this.state.set(InputEdits.removeAction(this.state.config(), this.map(), this.index()));
  }

  protected add(binding: InputBinding): void {
    this.state.set(InputEdits.addBinding(this.state.config(), this.map(), this.index(), binding));
  }

  protected choose(event: Event): void {
    const list = event.target as HTMLSelectElement;
    this.add(InputEdits.fresh(this.action().type, list.value));
    list.value = '';
  }

  protected setBinding(at: number, binding: InputBinding): void {
    this.state.set(InputEdits.setBinding(this.state.config(), this.map(), this.index(), at, binding));
  }

  protected removeBinding(at: number): void {
    this.state.set(InputEdits.removeBinding(this.state.config(), this.map(), this.index(), at));
  }

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.code());
      this.toast.show(tr('status.copied'));
    } catch (error) {
      console.error('Could not copy.', error);
      this.toast.error(tr('error.not_copied'));
    }
  }
}
