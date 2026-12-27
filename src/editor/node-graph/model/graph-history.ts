/**
 * Undo and redo for a graph: whole snapshots are kept (graphs are small).
 * Steps with the same key in quick succession (a drag, a slider) merge into one.
 */
export class GraphHistory<T> {
  private readonly done: T[] = [];
  private readonly undone: T[] = [];
  private lastKey: string | null = null;
  private lastTime = 0;

  constructor(private readonly limit = 100, private readonly mergeMs = 600) {}

  /**
   * Keeps the state before a change.
   * @param before The state the change starts from.
   * @param key Changes with the same key, close together, are undone as one.
   * @param now The time (ms), for tests.
   */
  push(before: T, key: string | null = null, now = Date.now()): void {
    const merge = key !== null && key === this.lastKey && now - this.lastTime < this.mergeMs;
    this.lastKey = key;
    this.lastTime = now;
    this.undone.length = 0;
    if (merge) return;
    this.done.push(before);
    if (this.done.length > this.limit) this.done.shift();
  }

  /** The state to go back to, given the current one; null when there is none. */
  undo(current: T): T | null {
    const before = this.done.pop();
    if (before === undefined) return null;
    this.undone.push(current);
    this.lastKey = null;
    return before;
  }

  /** The state to go forward to, given the current one; null when there is none. */
  redo(current: T): T | null {
    const after = this.undone.pop();
    if (after === undefined) return null;
    this.done.push(current);
    this.lastKey = null;
    return after;
  }

  get canUndo(): boolean {
    return this.done.length > 0;
  }

  get canRedo(): boolean {
    return this.undone.length > 0;
  }
}
