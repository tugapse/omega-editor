import { Injectable, signal } from '@angular/core';

/** How long a toast stays (ms). */
export const TOAST_DURATION = 3000;

/**
 * The editor's toast service.
 * Provides a mechanism to display short, temporary notification messages
 * to the user, typically shown near the top of the editor interface.
 * @injectable
 * @providesIn 'root'
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  /** The currently displayed toast message, or null if none is active. */
  readonly message = signal<string | null>(null);
  /** Timer reference for managing the toast display duration. */
  private timer: ReturnType<typeof setTimeout> | null = null;

  /**
   * Shows a message notification.
   * If a previous toast is active, it is cleared before showing the new one.
   *
   * @param message The string content of the toast message.
   * @param duration The duration in milliseconds the toast should remain visible. If 0, it remains until explicitly hidden.
   */
  show(message: string, duration = TOAST_DURATION): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.message.set(message);
    if (duration > 0) this.timer = setTimeout(() => this.hide(), duration);
  }

  /** Shows what went wrong, for longer. */
  error(message: string): void {
    this.show(message, 2 * TOAST_DURATION);
  }

  /**
   * Hides the currently displayed toast message immediately.
   * Clears any pending timeout associated with the current toast.
   */
  hide(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.message.set(null);
  }
}