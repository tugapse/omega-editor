import { Injectable, signal } from '@angular/core';
import {
  defaultHeightmapOptions, HeightmapTerrainOptions, LoadedHeightmap, NEW_TERRAIN_DEFAULT, NewTerrainOptions,
} from '@editor/scene/terrain-factory';

/** A heightmap the popup shows, and how it would become a terrain. */
export interface HeightmapRequest { loaded: LoadedHeightmap; options: HeightmapTerrainOptions }

/** The popups that ask how a new terrain is made; each answer is null when it is cancelled. */
@Injectable({ providedIn: 'root' })
export class TerrainDialogService {
  /** What the open "New terrain" popup shows, or null while it is closed. */
  readonly request = signal<NewTerrainOptions | null>(null);
  /** What the open heightmap popup shows, or null while it is closed. */
  readonly heightmapRequest = signal<HeightmapRequest | null>(null);
  /** The last answer, offered again next time. */
  private last: NewTerrainOptions = { ...NEW_TERRAIN_DEFAULT };
  private resolve: ((o: NewTerrainOptions | null) => void) | null = null;
  private resolveHeightmap: ((r: HeightmapRequest | null) => void) | null = null;

  /** Asks for a flat terrain's chunks. */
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

  /** Asks how a heightmap becomes a terrain (the popup can swap the file too). */
  askHeightmap(loaded: LoadedHeightmap): Promise<HeightmapRequest | null> {
    this.resolveHeightmap?.(null);
    this.heightmapRequest.set({ loaded, options: defaultHeightmapOptions(loaded) });
    return new Promise((resolve) => (this.resolveHeightmap = resolve));
  }

  respondHeightmap(answer: HeightmapRequest | null): void {
    this.heightmapRequest.set(null);
    const r = this.resolveHeightmap;
    this.resolveHeightmap = null;
    r?.(answer);
  }
}
