/**
 * Lets at most `limit` tasks run at once; the others wait in order. The shared host the API runs
 * on fails requests (500) when a page sends too many at the same time, as when a project with
 * many scripts is opened and every script is read at once.
 */
export class RequestGate {
  private active = 0;
  private readonly waiting: Array<() => void> = [];

  constructor(readonly limit: number) {}

  /** How many tasks are running. */
  get running(): number {
    return this.active;
  }

  /** How many tasks are waiting for a free place. */
  get queued(): number {
    return this.waiting.length;
  }

  /** Runs start now when there is a free place, else once one is freed. */
  enter(start: () => void): void {
    if (this.active < this.limit) {
      this.active++;
      start();
    } else {
      this.waiting.push(start);
    }
  }

  /** Frees the place of a task that ended, handing it to the next waiting one. */
  leave(): void {
    const next = this.waiting.shift();
    if (next) next();
    else this.active = Math.max(0, this.active - 1);
  }

  /** Forgets a task that no longer wants to start. */
  drop(start: () => void): void {
    const i = this.waiting.indexOf(start);
    if (i >= 0) this.waiting.splice(i, 1);
  }
}
