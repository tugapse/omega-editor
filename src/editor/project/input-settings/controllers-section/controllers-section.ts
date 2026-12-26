import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Input } from 'omega-game-engine';
import { INPUT_PLAYERS } from 'src/runtime/input-settings';
import { scoped } from '../../../../i18n/i18n';
import { ControllerMonitor } from '../controller-monitor';
import { InputNames } from '../input-names';

const tr = scoped('editor.project.input_settings');

/** The controllers connected now, what they are doing, and pairing Joy-Cons. */
@Component({
  selector: 'editor-input-controllers',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './controllers-section.html',
  styleUrls: ['../../../inspectors/settings/settings.scss', './controllers-section.scss'],
})
export class ControllersSection {
  protected readonly tr = tr;
  protected readonly names = InputNames;
  protected readonly players = INPUT_PLAYERS;
  protected readonly monitor = inject(ControllerMonitor);
  /** Only some browsers, on a safe page, talk to Joy-Cons directly. */
  protected readonly canPair = Input.controllers.webHidSupported && Input.controllers.secureContext;
  protected readonly failed = signal(false);

  constructor() {
    if (this.canPair) Input.reconnectControllers().catch((error) => console.warn('Controllers paired before could not be connected.', error));
  }

  protected async pair(): Promise<void> {
    this.failed.set(false);
    try {
      await Input.pairControllers();
    } catch (error) {
      console.error('Could not pair a controller.', error);
      this.failed.set(true);
    }
  }

  protected grip(grip: string | null): string {
    return tr(`grip.${(grip ?? 'pro').replace('-', '_')}`);
  }
}
