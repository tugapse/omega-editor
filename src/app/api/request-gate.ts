/** Time for RequestGate: the real clock, or a fake one in tests. */
export interface GateClock {
  now(): number;
  later(fn: () => void, ms: number): void;
}

const REAL_CLOCK: GateClock = {
  now: () => Date.now(),
  later: (fn, ms) => void setTimeout(fn, ms),
};

/**
 * Lets at most `limit` tasks run at once, and starts at most `perSecond` in any one second; the
 * others wait in order. The shared host the API runs on refuses more than a few new database
 * connections a second (each request opens one), as when a project with many scripts is opened
 * and every script is read at once.
 */
export class RequestGate {
  private active = 0;
  private readonly waiting: Array<() => void> = [];
  private starts: number[] = [];
  private wakeUp = false;

  constructor(
    readonly limit: number,
    readonly perSecond = Number.POSITIVE_INFINITY,
    private readonly clock: GateClock = REAL_CLOCK,
  ) {}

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
    this.waiting.push(start);
    this.pump();
  }

  /** Frees the place of a task that ended, handing it to the next waiting one. */
  leave(): void {
    this.active = Math.max(0, this.active - 1);
    this.pump();
  }

  /** Forgets a task that no longer wants to start. */
  drop(start: () => void): void {
    const i = this.waiting.indexOf(start);
    if (i >= 0) this.waiting.splice(i, 1);
  }

  private pump(): void {
    while (this.waiting.length && this.active < this.limit) {
      const now = this.clock.now();
      this.starts = this.starts.filter((t) => now - t < 1000);
      if (this.starts.length >= this.perSecond) {
        this.wakeAt(1000 - (now - this.starts[0]));
        return;
      }
      const next = this.waiting.shift()!;
      this.active++;
      this.starts.push(now);
      next();
    }
  }

  private wakeAt(ms: number): void {
    if (this.wakeUp) return;
    this.wakeUp = true;
    this.clock.later(() => {
      this.wakeUp = false;
      this.pump();
    }, Math.max(1, ms));
  }
}
