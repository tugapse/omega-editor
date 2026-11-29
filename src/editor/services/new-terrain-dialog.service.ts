import { Injectable, signal } from '@angular/core';
import { NEW_TERRAIN_DEFAULT, NewTerrainOptions } from '@editor/scene/terrain-factory';

/** Asks for a new terrain's blocks in a popup; the answer is null when it is cancelled. */
@Injectable({ providedIn: 'root' })
export class NewTerrainDialogService {
  /** What the open popup shows, or null while it is closed. */
  readonly request = signal<NewTerrainOptions | null>(null);
  /** The last answer, offered again next time. */
  private last: NewTerrainOptions = { ...NEW_TERRAIN_DEFAULT };
  private resolve: ((o: NewTerrainOptions | null) => void) | null = null;

  ask(): Promise<NewTerrainOptions | null> {
    this.resolve?.(null);
    this.request.set({ ...this.last });
    return new Promise((resolve) => (this.resolve = resolve));
  }

  respond(options: NewTerrainOptions | null): void {
    if (options) this.last = { ...options };
    this.request.set(null);
    const r = this.resolve;
    this.resolve = null;
    r?.(options);
  }
}
