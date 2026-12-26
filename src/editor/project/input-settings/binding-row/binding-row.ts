import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CanonicalButtonName } from 'omega-game-engine';
import { CONTROLLER_AXES, CONTROLLER_BUTTONS, CONTROLLER_STICKS, INPUT_PLAYERS, InputBinding, MOUSE_AXES, MOUSE_BUTTONS } from 'src/runtime/input-settings';
import { scoped } from '../../../../i18n/i18n';
import { CaptureButton } from '../capture-button/capture-button';
import { InputNames } from '../input-names';

const tr = scoped('editor.project.input_settings');

/** The keys of a binding made of several, and the sign of what each does. */
const KEY_PARTS: readonly { name: string; icon: string }[] = [
  { name: 'up', icon: 'fa-arrow-up' }, { name: 'left', icon: 'fa-arrow-left' }, { name: 'down', icon: 'fa-arrow-down' }, { name: 'right', icon: 'fa-arrow-right' },
  { name: 'negative', icon: 'fa-minus' }, { name: 'positive', icon: 'fa-plus' },
];

/** One way of doing an action: a key, a button, a stick, the mouse. */
@Component({
  selector: 'editor-input-binding',
  imports: [CaptureButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './binding-row.html',
  styleUrls: ['../../../inspectors/settings/settings.scss', './binding-row.scss'],
})
export class BindingRow {
  protected readonly tr = tr;
  protected readonly names = InputNames;
  protected readonly buttons = CONTROLLER_BUTTONS;
  protected readonly mouseButtons = MOUSE_BUTTONS;
  protected readonly players = Array.from({ length: INPUT_PLAYERS }, (_, i) => i);

  readonly binding = input.required<InputBinding>();
  readonly changed = output<InputBinding>();
  readonly removed = output<void>();

  /** The binding's values by name, whatever its kind. */
  protected readonly values = computed(() => this.binding() as unknown as Record<string, string | number | boolean | undefined>);
  protected readonly icon = computed(() => ({ keyboard: 'fa-keyboard', mouse: 'fa-computer-mouse', controller: 'fa-gamepad' })[this.binding().device]);
  protected readonly keys = computed(() => (this.binding().device === 'keyboard' ? KEY_PARTS.filter((p) => typeof this.values()[p.name] === 'string') : []));
  protected readonly axisButtons = computed(() => ['negativeButton', 'positiveButton'].filter((n) => this.values()[n] !== undefined));
  /** The list that says which stick, axis or movement it is. */
  protected readonly source = computed(() => {
    const v = this.values(), mouse = this.binding().device === 'mouse';
    if (v['stick'] !== undefined) return { name: 'stick', choices: CONTROLLER_STICKS as readonly string[] };
    if (v['axis'] !== undefined) return { name: 'axis', choices: mouse ? MOUSE_AXES : CONTROLLER_AXES as readonly string[] };
    return null;
  });
  /** The directions that can be turned round. */
  protected readonly inverts = computed(() => {
    const v = this.values();
    if (v['stick'] !== undefined || v['delta']) return ['invertX', 'invertY'];
    return v['axis'] !== undefined ? ['invert'] : [];
  });
  protected readonly amount = computed(() => (this.binding().device === 'mouse' && (this.values()['delta'] || this.values()['axis'] !== undefined) ? Number(this.values()['sensitivity'] ?? 1) : null));

  protected set(name: string, value: string | number | boolean | undefined): void {
    this.changed.emit({ ...this.binding(), [name]: value } as InputBinding);
  }

  /** The value of one part (a key, a controller's button) from what was pressed. */
  protected press(name: string, pressed: InputBinding): void {
    this.set(name, 'key' in pressed ? pressed.key : (pressed as { button: CanonicalButtonName }).button);
  }

  protected setAmount(event: Event): void {
    const box = event.target as HTMLInputElement, value = box.valueAsNumber;
    if (value > 0) this.set('sensitivity', value);
    else box.value = String(this.amount());
  }

  protected setPlayer(value: string): void {
    this.set('slot', value === '' ? undefined : Number(value));
  }

  protected snake(name: string): string {
    return name.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
  }
}
