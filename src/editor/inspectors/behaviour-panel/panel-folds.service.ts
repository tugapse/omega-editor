import { Injectable, signal } from '@angular/core';

const STORAGE_KEY = 'omega.inspectorFolds';
/** How many panels are remembered; the ones folded longest ago are forgotten first. */
const LIMIT = 2000;

/**
 * Which panels of the inspector are folded, each entity's apart: a panel goes by the id of the
 * behaviour (or transform) it shows. Only the ones someone opened or closed are remembered, in
 * this browser; the others are as their inspector wants them.
 */
@Injectable({ providedIn: 'root' })
export class PanelFoldsService {
  private readonly folds = signal(PanelFoldsService.read());

  /**
   * Whether a panel is folded.
   * @param id The id of what it shows.
   * @param usual How it is until someone opens or closes it.
   */
  folded(id: string, usual: boolean): boolean {
    return this.folds().get(id) ?? usual;
  }

  /** Remembers that a panel was opened or closed. */
  set(id: string, folded: boolean): void {
    // Read again: another tab of the editor may have changed others.
    const folds = PanelFoldsService.read();
    folds.delete(id);
    folds.set(id, folded);
    const kept = new Map([...folds].slice(-LIMIT));
    this.folds.set(kept);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...kept]));
    } catch {
      // No room or no storage: they last until the page is closed.
    }
  }

  private static read(): Map<string, boolean> {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
      return new Map((Array.isArray(saved) ? saved : []).filter((e) => Array.isArray(e) && typeof e[0] === 'string' && typeof e[1] === 'boolean'));
    } catch {
      return new Map();
    }
  }
}
