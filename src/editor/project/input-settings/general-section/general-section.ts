import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { createDefaultCalibrationConfig, DefaultJoyConMode, Input } from 'omega-game-engine';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { INPUT_PLAYERS } from 'src/runtime/input-settings';
import { scoped } from '../../../../i18n/i18n';
import { InputSettingsState } from '../input-settings-state';

const tr = scoped('editor.project.input_settings');

/** Input settings for the whole game: who has the keyboard, how Joy-Cons are held, how far a stick moves before it counts. */
@Component({
  selector: 'editor-input-general',
  imports: [RangeFillDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './general-section.html',
  styleUrls: ['../../../inspectors/settings/settings.scss'],
})
export class GeneralSection {
  protected readonly tr = tr;
  private readonly state = inject(InputSettingsState);
  protected readonly config = this.state.config;
  protected readonly players = Array.from({ length: INPUT_PLAYERS }, (_, i) => i);
  protected readonly modes: readonly DefaultJoyConMode[] = ['horizontal', 'vertical', 'dual'];
  protected readonly deadzone = computed(() => Math.round((this.config().calibration?.defaultProfile.leftStick.deadzone ?? 0.12) * 100));

  protected setKeyboardPlayer(value: string): void {
    this.state.set({ ...this.config(), keyboardSlot: Number(value) });
  }

  protected setMode(mode: DefaultJoyConMode): void {
    this.state.set({ ...this.config(), defaultJoyConMode: mode });
    // The engine holds only the next ones that way: those connected change too.
    for (let player = 0; player < Input.controllers.slotCount; player++) Input.setSlotGripMode(player, mode === 'horizontal' ? 'single' : mode);
  }

  /** The same for both sticks of every controller. */
  protected setDeadzone(event: Event): void {
    const deadzone = (event.target as HTMLInputElement).valueAsNumber / 100, calibration = this.config().calibration ?? createDefaultCalibrationConfig();
    const { defaultProfile: p } = calibration;
    this.state.set({
      ...this.config(),
      calibration: { ...calibration, defaultProfile: { ...p, leftStick: { ...p.leftStick, deadzone }, rightStick: { ...p.rightStick, deadzone } } },
    });
  }
}
