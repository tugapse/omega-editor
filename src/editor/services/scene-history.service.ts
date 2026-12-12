import { computed, Injectable, signal } from '@angular/core';

/** One change to the scene that can be taken back and done again. */
export interface HistoryEntry {
  /** What the change was, for the toasts ("Delete \"Tree\""). */
  label: string;
  undo(): void | Promise<void>;
  redo(): void | Promise<void>;
}

/**
 * Undo / redo for the scene's structure (entities added, deleted, moved,
 * renamed). The terrain keeps its own history. Cleared when a scene opens.
 */
@Injectable({ providedIn: 'root' })
export class SceneHistoryService {
  static readonly LIMIT = 50;

  private readonly done = signal<HistoryEntry[]>([]);
  private readonly undone = signal<HistoryEntry[]>([]);
  /** One undo or redo at a time (they may wait for prefabs to load). */
  private busy = false;

  readonly canUndo = computed(() => this.done().length > 0);
  readonly canRedo = computed(() => this.undone().length > 0);
  /** Bumped on every change, so the editor can tell the scene has unsaved changes. */
  readonly version = signal(0);

  record(entry: HistoryEntry): void {
    this.done.update((d) => [...d, entry].slice(-SceneHistoryService.LIMIT));
    this.undone.set([]);
    this.version.update((v) => v + 1);
  }

  /** The entry taken back, or null when there was none (or one is still running). */
  async undo(): Promise<HistoryEntry | null> {
    const entry = this.done().at(-1);
    if (!entry || this.busy) return null;
    return this.run(entry, () => entry.undo(), () => {
      this.done.update((d) => d.slice(0, -1));
      this.undone.update((u) => [...u, entry]);
    });
  }

  async redo(): Promise<HistoryEntry | null> {
    const entry = this.undone().at(-1);
    if (!entry || this.busy) return null;
    return this.run(entry, () => entry.redo(), () => {
      this.undone.update((u) => u.slice(0, -1));
      this.done.update((d) => [...d, entry]);
    });
  }

  clear(): void {
    this.done.set([]);
    this.undone.set([]);
  }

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
