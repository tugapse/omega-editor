import { ChangeDetectionStrategy, Component, computed, effect, HostListener, inject, signal } from '@angular/core';
import {
  MAX_NEW_TERRAIN_CHUNKS,
  MAX_NEW_TERRAIN_SIDE,
  NEW_TERRAIN_CHUNK_SIZES,
  NEW_TERRAIN_DEFAULT,
  NEW_TERRAIN_RESOLUTIONS,
  NewTerrainOptions,
  TerrainFactory,
} from '@editor/terrain/creation/terrain-factory';
import { TerrainDialogService } from '@editor/terrain/creation/terrain-dialog.service';
import { scoped } from '../../../../i18n/i18n';

const tr = scoped('editor.new_terrain_dialog');

/** The popup for a new flat terrain: the blocks' size and detail, and how many across and deep. */
@Component({
  selector: 'editor-new-terrain-dialog',
  templateUrl: './new-terrain-dialog.html',
  styleUrl: './new-terrain-dialog.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NewTerrainDialog {
  protected readonly tr = tr;

  private readonly dialog = inject(TerrainDialogService);
  /** Determines if the terrain creation dialog is currently open. */
  readonly open = computed(() => this.dialog.request() !== null);
  /** Holds the current configuration options for the new terrain. */
  readonly options = signal<NewTerrainOptions>({ ...NEW_TERRAIN_DEFAULT });
  readonly chunkSizes = NEW_TERRAIN_CHUNK_SIZES;
  readonly resolutions = NEW_TERRAIN_RESOLUTIONS;
  readonly maxSide = MAX_NEW_TERRAIN_SIDE;
  readonly maxChunks = MAX_NEW_TERRAIN_CHUNKS;

  /** Calculates the total width of the terrain based on chunk size and chunksX. */
  readonly width = computed(() => this.options().chunkSize * this.options().chunksX);
  /** Calculates the total depth of the terrain based on chunk size and chunksZ. */
  readonly depth = computed(() => this.options().chunkSize * this.options().chunksZ);
  /** Calculates the total number of chunks in the terrain. */
  readonly count = computed(() => this.options().chunksX * this.options().chunksZ);
  /** Calculates the spacing between terrain blocks. */
  readonly spacing = computed(() => this.options().chunkSize / this.options().resolution);
  /** Determines if the terrain is considered 'heavy' based on chunk count and resolution. */
  readonly heavy = computed(() => this.count() * (this.options().resolution / 128) ** 2 > 64);

  constructor() {
    /**
     * Effect that watches for a request from the dialog service.
     * When a request is received, it updates the component's options signal with the clamped values.
     */
    effect(() => {
      const r = this.dialog.request();
      if (r) this.options.set(TerrainFactory.clampOptions(r));
    });
  }

  /**
   * Sets a specific option value based on an input event.
   * @param key The key of the option to update in NewTerrainOptions.
   * @param e The event object from the input element.
   */
  set(key: keyof NewTerrainOptions, e: Event): void {
    const v = Number((e.target as HTMLInputElement | HTMLSelectElement).value);
    this.options.set(TerrainFactory.clampOptions({ ...this.options(), [key]: v }));
  }

  /**
   * Updates the chunksX and chunksZ options based on a click event in the grid picker.
   * @param x The number of blocks across (chunksX).
   * @param z The number of blocks deep (chunksZ).
   */
  pick(x: number, z: number): void {
    this.options.set(TerrainFactory.clampOptions({ ...this.options(), chunksX: x, chunksZ: z }));
  }

  /**
   * Generates an array of sequential numbers starting from 1 up to n.
   * @param n The number of elements to generate.
   * @returns An array of numbers [1, 2, ..., n].
   */
  range(n: number): number[] { return Array.from({ length: n }, (_, i) => i + 1); }

  /**
   * Formats a raw meter value into a human-readable string (km or m).
   * @param m The value in meters.
   * @returns A formatted string representing the distance.
   */
  formatMetres(m: number): string { return m >= 1000 ? `${(m / 1000).toFixed(m % 1000 ? 2 : 0)} km` : `${m} m`; }

  /**
   * Finalizes the configuration and responds to the dialog service with the chosen terrain options.
   */
  create(): void { this.dialog.respond(TerrainFactory.clampOptions(this.options())); }
  /**
   * Cancels the creation process and responds to the dialog service with null.
   */
  cancel(): void { this.dialog.respond(null); }

  /**
   * Handles global keydown events on the document.
   * Allows escaping the dialog or confirming creation with Enter (unless focused on a select element).
   * @param e The KeyboardEvent object.
   */
  @HostListener('document:keydown', ['$event'])
  onKey(e: KeyboardEvent): void {
    if (!this.open()) return;
    if (e.key === 'Escape') { e.preventDefault(); this.cancel(); }
    else if (e.key === 'Enter' && !(e.target instanceof HTMLSelectElement)) { e.preventDefault(); this.create(); }
  }
}