import { Injectable, signal } from '@angular/core';
import { NEW_TERRAIN_DEFAULT, NewTerrainOptions } from '@editor/terrain/creation/terrain-factory';
import { HeightmapTerrainOptions, HeightmapTerrain } from '@editor/terrain/heightmap/heightmap-terrain';
import { LoadedHeightmap } from '@editor/terrain/heightmap/heightmap-file.service';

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

  /**
   * Asks for a flat terrain's chunks.
   * @returns {Promise<NewTerrainOptions | null>} A promise that resolves with the user's options or null if cancelled.
   */
  ask(): Promise<NewTerrainOptions | null> {
    this.resolve?.(null);
    this.request.set({ ...this.last });
    return new Promise((resolve) => (this.resolve = resolve));
  }

  /**
   * Processes the user's response for creating a new terrain.
   * @param {NewTerrainOptions | null} options The options provided by the user, or null if cancelled.
   */
  respond(options: NewTerrainOptions | null): void {
    if (options) this.last = { ...options };
    this.request.set(null);
    const r = this.resolve;
    this.resolve = null;
    r?.(options);
  }

  /**
   * Asks how a heightmap becomes a terrain (the popup can swap the file too).
   * @param {LoadedHeightmap} loaded The loaded heightmap data.
   * @returns {Promise<HeightmapRequest | null>} A promise that resolves with the heightmap request details or null if cancelled.
   */
  askHeightmap(loaded: LoadedHeightmap): Promise<HeightmapRequest | null> {
    this.resolveHeightmap?.(null);
    this.heightmapRequest.set({ loaded, options: HeightmapTerrain.defaults(loaded) });
    return new Promise((resolve) => (this.resolveHeightmap = resolve));
  }

  /**
   * Processes the user's response for heightmap terrain creation.
   * @param {HeightmapRequest | null} answer The request details provided by the user, or null if cancelled.
   */
  respondHeightmap(answer: HeightmapRequest | null): void {
    this.heightmapRequest.set(null);
    const r = this.resolveHeightmap;
    this.resolveHeightmap = null;
    r?.(answer);
  }
}