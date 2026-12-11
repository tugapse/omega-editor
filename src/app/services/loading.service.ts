import { Injectable, signal } from '@angular/core';
import { scoped } from '../../i18n/i18n';

const tr = scoped('app.services.loading');

@Injectable({
  providedIn: 'root',
})
export class LoadingService {
  readonly visible = signal<boolean>(false);
  readonly message = signal<string>(tr('status.loading_default'));

  /**
   * Activates the global loading screen and blocks user interactions
   * @param displayMessage Custom text to present below the spinner
   */
  show(displayMessage: string = tr('status.loading_default')): void {
    this.message.set(displayMessage);
    this.visible.set(true);
  }

  /**
   * Hides the loading screen and restores input accessibility
   */
  hide(): void {
    this.visible.set(false);
  }
}
