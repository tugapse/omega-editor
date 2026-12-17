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
 * Undo / redo for the scene's structure (entities added, deleted, moved,
 * renamed). The terrain keeps its own history. Cleared when a scene opens.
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

  /** Computed property indicating if an undo operation is possible. */
  readonly canUndo = computed(() => this.done().length > 0);
  /** Computed property indicating if a redo operation is possible. */
  readonly canRedo = computed(() => this.undone().length > 0);
  /** Bumped on every change, so the editor can tell the scene has unsaved changes. */
  readonly version = signal(0);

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
    const entry = this.done().at(-1);
    if (!entry || this.busy) return null;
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
    const entry = this.undone().at(-1);
    if (!entry || this.busy) return null;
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