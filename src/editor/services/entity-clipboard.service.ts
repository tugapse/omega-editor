import { computed, Injectable, signal } from '@angular/core';
import { EntitySnapshot } from './entity-snapshot.service';

/**
 * The editor's entity clipboard: snapshots of the copied (or cut) entities.
 * The first paste after a cut keeps their ids (the entities moved); every
 * other paste makes copies with fresh ids.
 * @injectable()
 */
@Injectable({ providedIn: 'root' })
export class EntityClipboardService {
  /** Stores the snapshots of entities that have been copied or cut. */
  private readonly copied = signal<EntitySnapshot[]>([]);
  /** Flag indicating if the current clipboard content originated from a 'cut' operation. */
  private moving = false;

  /**
   * Computed property indicating whether there are any entities available in the clipboard.
   * @returns {boolean} True if the clipboard contains one or more entities.
   */
  readonly hasEntity = computed(() => this.copied().length > 0);

  /**
   * Sets the current contents of the entity clipboard.
   * @param {EntitySnapshot[]} snapshots - The array of entity snapshots to store.
   * @param {boolean} cut - A flag indicating if the operation was a 'cut' (true) or a 'copy' (false).
   */
  set(snapshots: EntitySnapshot[], cut: boolean): void {
    this.copied.set(snapshots);
    this.moving = cut;
  }

  /**
   * Retrieves the current clipboard contents and determines if IDs should be preserved upon pasting.
   * @returns {{ snapshots: EntitySnapshot[]; keepIds: boolean }} An object containing the entity snapshots and a boolean indicating if IDs should be kept.
   */
  take(): { snapshots: EntitySnapshot[]; keepIds: boolean } {
    const keepIds = this.moving;
    this.moving = false;
    return { snapshots: this.copied(), keepIds };
  }
}