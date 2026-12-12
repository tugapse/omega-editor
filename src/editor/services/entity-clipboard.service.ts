import { computed, Injectable, signal } from '@angular/core';
import { EntitySnapshot } from './entity-snapshot.service';

/**
 * The editor's entity clipboard: snapshots of the copied (or cut) entities.
 * The first paste after a cut keeps their ids (the entities moved); every
 * other paste makes copies with fresh ids.
 */
@Injectable({ providedIn: 'root' })
export class EntityClipboardService {
  private readonly copied = signal<EntitySnapshot[]>([]);
  private moving = false;

  readonly hasEntity = computed(() => this.copied().length > 0);

  set(snapshots: EntitySnapshot[], cut: boolean): void {
    this.copied.set(snapshots);
    this.moving = cut;
  }

  /** What to paste, and whether it keeps its ids (only once after a cut). */
  take(): { snapshots: EntitySnapshot[]; keepIds: boolean } {
    const keepIds = this.moving;
    this.moving = false;
    return { snapshots: this.copied(), keepIds };
  }
}
