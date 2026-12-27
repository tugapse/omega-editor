import { computed, Injectable, signal } from '@angular/core';

/**
 * Interface defining a single entry in the scene history stack.
 * Each entry encapsulates a change that can be reversed or reapplied.
 */
export interface HistoryEntry {
  /** What the change was, for the toasts ("Delete \"Tree\""). */
  label: string;
  /** Executes the undo operation for this entry. */
  undo(): void | Promise<void>;
  /** Executes the redo operation for this entry. */
  redo(): void | Promise<void>;
}

/**
 * Undo / redo for the scene: its structure (entities added, deleted, moved,
 * renamed) and what is changed in them (`EntityEditsService`). A terrain's strokes are steps here too (`TerrainStrokesService`). Cleared when a scene opens.
 * @injectable { providedIn: 'root' }
 */
@Injectable({ providedIn: 'root' })
export class SceneHistoryService {
  /** The maximum number of history entries to retain. */
  static readonly LIMIT = 50;

  /** The stack of actions that have been performed and can be undone. */
  private readonly done = signal<HistoryEntry[]>([]);
  /** The stack of actions that have been undone and can be redone. */
  private readonly undone = signal<HistoryEntry[]>([]);
  /** Flag indicating if an undo or redo operation is currently in progress. */
  private busy = false;

  /** Those who may still have a change to record when a step is asked for. */
  private readonly settlers = new Set<() => void>();

  /** Those in the middle of something that no step may cut into. */
  private readonly waits = new Set<() => boolean>();

  /** Computed property indicating if an undo operation is possible. */
  readonly canUndo = computed(() => this.done().length > 0);
  /** Computed property indicating if a redo operation is possible. */
  readonly canRedo = computed(() => this.undone().length > 0);
  /** Bumped on every change, so the editor can tell the scene has unsaved changes. */
  readonly version = signal(0);

  /** The last change, the one undo would take back. */
  get last(): HistoryEntry | null {
    return this.done().at(-1) ?? null;
  }

  /**
   * Runs `settle` right before each undo and redo, to record what is not recorded yet.
   * @returns Stops it.
   */
  beforeStep(settle: () => void): () => void {
    this.settlers.add(settle);
    return () => this.settlers.delete(settle);
  }

  /**
   * No undo nor redo while `busy` says so.
   * @returns Stops asking it.
   */
  waitWhile(busy: () => boolean): () => void {
    this.waits.add(busy);
    return () => this.waits.delete(busy);
  }

  /** Makes a change part of the last step, which was the start of it. */
  extendLast(more: HistoryEntry): void {
    const { last } = this;
    if (!last) return this.record(more);
    const both: HistoryEntry = {
      label: last.label,
      undo: async () => { await more.undo(); await last.undo(); },
      redo: async () => { await last.redo(); await more.redo(); },
    };
    this.done.update((d) => [...d.slice(0, -1), both]);
    this.version.update((v) => v + 1);
  }

  private get waiting(): boolean {
    return this.busy || [...this.waits].some((busy) => busy());
  }

  /**
   * Records a new change into the history stack.
   * This clears the redo stack as a new action invalidates future redos.
   * @param entry The history entry representing the change.
   */
  record(entry: HistoryEntry): void {
    this.done.update((d) => [...d, entry].slice(-SceneHistoryService.LIMIT));
    this.undone.set([]);
    this.version.update((v) => v + 1);
  }

  /**
   * Attempts to undo the last recorded change.
   * @returns A promise that resolves to the HistoryEntry that was undone, or null if no entry exists or an operation is busy.
   */
  async undo(): Promise<HistoryEntry | null> {
    if (this.waiting) return null;
    this.settlers.forEach((settle) => settle());
    const entry = this.done().at(-1);
    if (!entry) return null;
    return this.run(entry, () => entry.undo(), () => {
      this.done.update((d) => d.slice(0, -1));
      this.undone.update((u) => [...u, entry]);
    });
  }

  /**
   * Attempts to redo the last undone change.
   * @returns A promise that resolves to the HistoryEntry that was redone, or null if no entry exists or an operation is busy.
   */
  async redo(): Promise<HistoryEntry | null> {
    if (this.waiting) return null;
    this.settlers.forEach((settle) => settle());
    const entry = this.undone().at(-1);
    if (!entry) return null;
    return this.run(entry, () => entry.redo(), () => {
      this.undone.update((u) => u.slice(0, -1));
      this.done.update((d) => [...d, entry]);
    });
  }

  /**
   * Clears both the undo and redo history stacks, effectively resetting the history state.
   */
  clear(): void {
    this.done.set([]);
    this.undone.set([]);
  }

  /**
   * Executes a history action safely, managing the busy state and versioning.
   * @param entry The history entry to execute.
   * @param action The function containing the undo/redo logic.
   * @param after The callback function to execute after the action completes successfully.
   * @returns A promise that resolves with the executed HistoryEntry.
   * @throws The error thrown by the action if it fails.
   */
  private async run(entry: HistoryEntry, action: () => void | Promise<void>, after: () => void): Promise<HistoryEntry> {
    this.busy = true;
    try {
      await action();
      after();
      this.version.update((v) => v + 1);
      return entry;
    } catch (err) {
      // A step that cannot run (its entities are gone) would block every one before it.
      this.clear();
      throw err;
    } finally {
      this.busy = false;
    }
  }
}