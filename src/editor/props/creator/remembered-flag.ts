import { signal } from '@angular/core';

/** A choice that is still there the next time. */
export class RememberedFlag {
  private readonly state;
  /** Whether it is on. */
  readonly on;

  /**
   * @param key Its name in the browser's storage.
   * @param usual What it is until it is chosen.
   */
  constructor(private readonly key: string, usual: boolean) {
    const kept = localStorage.getItem(key);
    this.state = signal(kept === null ? usual : kept === '1');
    this.on = this.state.asReadonly();
  }

  toggle(): void {
    this.state.set(!this.state());
    localStorage.setItem(this.key, this.state() ? '1' : '0');
  }
}
