import { signal } from '@angular/core';

/** How often what reads `time` hears of it while the clip plays (ms). */
const TOLD_EVERY = 100;

/**
 * Where the timeline's cursor is. `at` is always exact. The signal follows every jump, but only a
 * few times a second while the clip plays: a signal that changed in every frame would have Angular
 * check the panel, and the browser lay it out, in the time the scene needs to be drawn.
 */
export class Playhead {
  private readonly told = signal(0);
  private position = 0;
  private toldAt = -Infinity;

  /** The time, for what is only read (a value, the frame's number). */
  readonly time = this.told.asReadonly();

  /** The exact time, in seconds. */
  get at(): number {
    return this.position;
  }

  /** Goes to a time; everyone knows at once. */
  jump(time: number): void {
    this.position = time;
    this.toldAt = -Infinity;
    this.told.set(time);
  }

  /** Goes on to a time while playing, in the frame at `now` (ms). */
  advance(time: number, now: number): void {
    this.position = time;
    if (now - this.toldAt < TOLD_EVERY) return;
    this.toldAt = now;
    this.told.set(time);
  }
}
