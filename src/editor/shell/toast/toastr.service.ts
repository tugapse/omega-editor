import { Injectable, signal } from '@angular/core';

/**
 * @interface ToastMessage
 * @description Defines the structure for a single toast notification displayed to the user.
 */
export interface ToastMessage {
  /** Unique identifier for the toast message. */
  id: number;
  /** The textual content of the toast message. */
  message: string;
  /** The category or type of the toast (success, error, or info). */
  type: 'success' | 'error' | 'info';
}

/**
 * @class ToastService
 * @description Manages the state and display logic for transient toast notifications across the application.
 * It provides methods to easily trigger success, error, or informational messages.
 * @injectable
 * @providesIn root
 */
@Injectable({
  providedIn: 'root',
})
export class ToastService {
  /**
   * @property toasts
   * @description A signal holding the current array of active ToastMessage objects.
   */
  public toasts = signal<ToastMessage[]>([]);
  private nextId = 0;

  /**
   * @method show
   * @description Displays a new toast notification for a specified duration.
   * @param message The string content to display in the toast.
   * @param type The type of the toast ('success', 'error', or 'info'). Defaults to 'info'.
   * @param duration The time in milliseconds the toast should remain visible. Defaults to 4000ms.
   * @returns void
   */
  public show(
    message: string,
    type: 'success' | 'error' | 'info' = 'info',
    duration: number = 4000,
  ): void {
    const id = this.nextId++;
    this.toasts.update((current) => [...current, { id, message, type }]);

    setTimeout(() => {
      this.toasts.update((current) => current.filter((t) => t.id !== id));
    }, duration);
  }

  /**
   * @method success
   * @description Shows a toast notification indicating a successful operation.
   * @param msg The success message content.
   * @returns void
   */
  public success(msg: string): void {
    this.show(msg, 'success');
  }
  /**
   * @method error
   * @description Shows a toast notification indicating an error, with a longer default display time.
   * @param msg The error message content.
   * @returns void
   */
  public error(msg: string): void {
    this.show(msg, 'error', 6000);
  }
  /**
   * @method info
   * @description Shows a standard informational toast notification.
   * @param msg The informational message content.
   * @returns void
   */
  public info(msg: string): void {
    this.show(msg, 'info');
  }
}