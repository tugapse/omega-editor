import { Injectable, signal } from '@angular/core';
import type { EngineStats } from '@editor/components/canvas/canvas';

/**
 * The viewport's frame times, for graphs: the canvas pushes the time between
 * drawn frames (GPU waits included) into a ring, outside Angular's zone, and
 * its once-a-second averages into `latest`.
 */
@Injectable({ providedIn: 'root' })
export class FrameStatsService {
  /** About 10 s at 60 FPS. */
  readonly capacity = 600;
  private readonly ring = new Float32Array(this.capacity);
  private readonly stamps = new Float64Array(this.capacity);
  private head = 0;
  private count = 0;

  /** The canvas's latest averages (once a second). */
  readonly latest = signal<EngineStats | null>(null);

  /** One drawn frame: `ms` since the one before, at `now` (performance.now). */
  push(ms: number, now = performance.now()): void {
    this.ring[this.head] = ms;
    this.stamps[this.head] = now;
    this.head = (this.head + 1) % this.capacity;
    this.count = Math.min(this.count + 1, this.capacity);
  }

  /** The frames of the last `seconds`, oldest first, as [age in s, ms] pairs. */
  recent(seconds: number, now = performance.now()): [number, number][] {
    const out: [number, number][] = [];
    for (let i = this.count; i > 0; i--) {
      const k = (this.head - i + this.capacity) % this.capacity;
      const age = (now - this.stamps[k]) / 1000;
      if (age <= seconds) out.push([age, this.ring[k]]);
    }
    return out;
  }
}
