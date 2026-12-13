import { Injectable, signal } from '@angular/core';

/** How long a toast stays (ms). */
export const TOAST_DURATION = 3000;

/** The editor's toast: one short message under the top bar. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly message = signal<string | null>(null);
  private timer: ReturnType<typeof setTimeout> | null = null;

  /** Shows a message; it goes after `duration` ms, or stays (0) until the next one. */
  show(message: string, duration = TOAST_DURATION): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.message.set(message);
    if (duration > 0) this.timer = setTimeout(() => this.hide(), duration);
  }

  hide(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.message.set(null);
  }
}
