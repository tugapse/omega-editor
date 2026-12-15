import { Injectable, signal } from '@angular/core';
import { scoped } from '../../i18n/i18n';

const tr = scoped('app.services.loading');

/**
 * @description Service responsible for managing the global loading state across the application.
 * It provides signals to track visibility and the associated status message.
 * @package LoadingService
 */
@Injectable({
  providedIn: 'root',
})
export class LoadingService {
  /**
   * @property {Signal<boolean>} visible - Indicates whether the global loading screen is currently displayed.
   */
  readonly visible = signal<boolean>(false);
  /**
   * @property {Signal<string>} message - The current status message displayed on the loading screen.
   */
  readonly message = signal<string>(tr('status.loading_default'));

  /**
   * Activates the global loading screen and blocks user interactions.
   * @param {string} [displayMessage=tr('status.loading_default')] Custom text to present below the spinner.
   */
  show(displayMessage: string = tr('status.loading_default')): void {
    this.message.set(displayMessage);
    this.visible.set(true);
  }

  /**
   * Hides the loading screen and restores input accessibility.
   */
  hide(): void {
    this.visible.set(false);
  }
}