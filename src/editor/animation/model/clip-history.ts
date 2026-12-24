import { computed, signal } from '@angular/core';
import { AnimationClipData } from 'omega-game-engine';

const LIMIT = 100;
/** Changes of one kind closer than this (ms) are one step: a gizmo drag is recorded many times. */
const TOGETHER = 700;

/** The open clip and its undo steps. */
export class ClipHistory {
  private readonly past = signal<AnimationClipData[]>([]);
  private readonly future = signal<AnimationClipData[]>([]);
  private last: { gesture: string; at: number } | null = null;

  readonly clip = signal<AnimationClipData | null>(null);
  readonly canUndo = computed(() => this.past().length > 0);
  readonly canRedo = computed(() => this.future().length > 0);

  /** Starts over with another clip. */
  open(clip: AnimationClipData | null): void {
    this.past.set([]);
    this.future.set([]);
    this.last = null;
    this.clip.set(clip);
  }

  /**
   * Changes the clip.
   * @param gesture Changes in a row with the same name are undone together.
   * @param within How close in time (ms) they have to be.
   * @returns False when nothing changed.
   */
  change(next: AnimationClipData, gesture = '', within = TOGETHER, now = performance.now()): boolean {
    const current = this.clip();
    if (!current || next === current) return false;
    const joins = !!gesture && this.last?.gesture === gesture && now - this.last.at < within;
    if (!joins) this.past.update((p) => [...p, current].slice(-LIMIT));
    this.future.set([]);
    this.last = gesture ? { gesture, at: now } : null;
    this.clip.set(next);
    return true;
  }

  undo(): boolean {
    return this.step(this.past, this.future);
  }

  redo(): boolean {
    return this.step(this.future, this.past);
  }

  private step(from: typeof this.past, to: typeof this.past): boolean {
    const current = this.clip(), next = from().at(-1);
    if (!current || !next) return false;
    from.update((s) => s.slice(0, -1));
    to.update((s) => [...s, current]);
    this.last = null;
    this.clip.set(next);
    return true;
  }
}
