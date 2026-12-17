import { ChangeDetectionStrategy, Component, computed, effect, ElementRef, HostListener, inject, signal, viewChild } from '@angular/core';
import { heightmapToRgba } from 'omega-game-engine';
import { TerrainDialogService } from '@editor/terrain/creation/terrain-dialog.service';
import { scoped } from '../../../../i18n/i18n';
import { HeightmapTerrainOptions, MAX_HEIGHTMAP_CHUNKS, HeightmapTerrain } from '@editor/terrain/heightmap/heightmap-terrain';
import { LoadedHeightmap, HeightmapFileService } from '@editor/terrain/heightmap/heightmap-file.service';

const tr = scoped('editor.heightmap_terrain_dialog');

/** Longest side of the preview (CSS px). */
const PREVIEW = 260;

/**
 * The popup for a terrain from a heightmap: the image with the chunks it
 * would get drawn over it, its width, the heights of black and white and the
 * smoothing. Another file can be picked from it.
 * @component
 */
@Component({
  selector: 'editor-heightmap-terrain-dialog',
  templateUrl: './heightmap-terrain-dialog.html',
  styleUrls: ['../../creation/new-terrain-dialog/new-terrain-dialog.scss', './heightmap-terrain-dialog.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeightmapTerrainDialog {
  protected readonly tr = tr;

  private readonly dialog = inject(TerrainDialogService);
  private readonly files = inject(HeightmapFileService);
  /** Determines if the heightmap request dialog is currently open. */
  readonly open = computed(() => this.dialog.heightmapRequest() !== null);
  /** Holds the loaded heightmap data, or null if none is loaded. */
  readonly loaded = signal<LoadedHeightmap | null>(null);
  /** Holds the current configuration options for the heightmap terrain. */
  readonly options = signal<HeightmapTerrainOptions>({ width: 512, minHeight: 0, maxHeight: 100, smooth: true });
  /** Holds any error message encountered during loading or processing. */
  readonly error = signal('');
  /** Indicates if an asynchronous operation (like file loading) is currently in progress. */
  readonly busy = signal(false);
  /** The maximum number of chunks allowed for the heightmap terrain. */
  readonly maxChunks = MAX_HEIGHTMAP_CHUNKS;

  /**
   * Computes the terrain plan based on the loaded heightmap and current options.
   * @returns {ReturnType<typeof HeightmapTerrain.plan> | null} The terrain plan, or null if no heightmap is loaded.
   */
  readonly plan = computed(() => {
    const l = this.loaded();
    return l ? HeightmapTerrain.plan(l.map, this.options()) : null;
  });
  /**
   * Computes the total depth of the terrain based on the plan dimensions.
   * @returns {number} The total depth in units.
   */
  readonly depth = computed(() => {
    const p = this.plan();
    return p ? p.settings.size * p.chunksZ : 0;
  });

  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('preview');
  /** The image representation of the heightmap, rendered once the file is loaded. */
  private picture: HTMLCanvasElement | null = null;

  constructor() {
    /**
     * Effect that reacts to changes in the heightmap request status from the dialog service.
     * Updates the error, loaded state, and options when a new request is initiated.
     */
    effect(() => {
      const r = this.dialog.heightmapRequest();
      if (!r) return;
      this.error.set('');
      this.setLoaded(r.loaded);
      this.options.set({ ...r.options });
    });
    // Redraws when the canvas appears, the file changes or the chunks do.
    effect(() => this.draw(this.canvas()?.nativeElement, this.loaded(), this.plan()));
  }

  /**
   * Updates a specific terrain option (width, minHeight, or maxHeight) based on an input event.
   * @param {('width' | 'minHeight' | 'maxHeight')} key The option key to update.
   * @param {Event} e The DOM event from the input element.
   */
  setNumber(key: 'width' | 'minHeight' | 'maxHeight', e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (!Number.isFinite(v)) return;
    this.options.set({ ...this.options(), [key]: key === 'width' ? Math.max(16, v) : v });
  }

  /**
   * Toggles the smoothing setting for the terrain options.
   */
  toggleSmooth(): void { this.options.set({ ...this.options(), smooth: !this.options().smooth }); }

  /**
   * Prompts the user to select a heightmap file, loads it, and updates the component state.
   * @returns {Promise<void>} A promise that resolves when the file selection and loading process is complete.
   */
  async chooseFile(): Promise<void> {
    const file = await this.files.pick();
    if (!file) return;
    this.busy.set(true);
    try {
      const loaded = await this.files.load(file);
      const keep = this.options();
      this.setLoaded(loaded);
      // A new image keeps the heights; its width follows the pixels, as at first.
      this.options.set({ ...keep, width: Math.max(loaded.map.width - 1, 16), smooth: loaded.bits === 8 });
      this.error.set('');
    } catch (err) {
      console.error('[terrain] The heightmap could not be read.', err);
      this.error.set(tr('error.heightmap_read_failed'));
    } finally {
      this.busy.set(false);
    }
  }

  /**
   * Formats a raw meter value into a human-readable string (km or m).
   * @param {number} m The value in meters.
   * @returns {string} The formatted string.
   */
  formatMetres(m: number): string { return m >= 1000 ? `${(m / 1000).toFixed(2)} km` : `${Math.round(m)} m`; }

  /**
   * Finalizes the terrain creation process and notifies the dialog service with the loaded data and options.
   */
  create(): void {
    const loaded = this.loaded();
    if (!loaded || this.busy()) return;
    this.dialog.respondHeightmap({ loaded, options: { ...this.options() } });
  }

  /**
   * Cancels the terrain creation process and notifies the dialog service with null.
   */
  cancel(): void { this.dialog.respondHeightmap(null); }

  /**
   * Handles keyboard events on the document. Allows 'Escape' to cancel and 'Enter' to create.
   * @param {KeyboardEvent} e The keyboard event.
   */
  @HostListener('document:keydown', ['$event'])
  onKey(e: KeyboardEvent): void {
    if (!this.open()) return;
    if (e.key === 'Escape') { e.preventDefault(); this.cancel(); }
    else if (e.key === 'Enter') { e.preventDefault(); this.create(); }
  }

  /**
   * Sets the loaded heightmap data, creating a canvas representation of the heightmap image.
   * @param {LoadedHeightmap} loaded The heightmap data structure.
   */
  private setLoaded(loaded: LoadedHeightmap): void {
    if (loaded === this.loaded()) return;
    const { map } = loaded;
    const c = document.createElement('canvas');
    c.width = map.width;
    c.height = map.height;
    c.getContext('2d')!.putImageData(new ImageData(heightmapToRgba(map) as Uint8ClampedArray<ArrayBuffer>, map.width, map.height), 0, 0);
    this.picture = c;
    this.loaded.set(loaded);
  }

  /**
   * Draws the heightmap preview onto the canvas, overlaying the chunk grid lines.
   * @param {HTMLCanvasElement | undefined} canvas The canvas element to draw upon.
   * @param {LoadedHeightmap | null} loaded The loaded heightmap data.
   * @param {ReturnType<typeof HeightmapTerrain.plan> | null} plan The calculated terrain plan.
   */
  private draw(canvas: HTMLCanvasElement | undefined, loaded: LoadedHeightmap | null, plan: ReturnType<typeof HeightmapTerrain.plan> | null): void {
    if (!canvas || !loaded || !plan || !this.picture) return;
    // The terrain's proportions (whole chunks), the image stretched over them.
    const aspect = plan.chunksZ / plan.chunksX;
    const w = aspect <= 1 ? PREVIEW : PREVIEW / aspect, h = w * aspect;
    const dpr = window.devicePixelRatio || 1;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this.picture, 0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = 'rgba(90, 160, 255, 0.85)';
    ctx.lineWidth = Math.max(1, dpr);
    ctx.beginPath();
    for (let i = 1; i < plan.chunksX; i++) {
      const x = Math.round((i / plan.chunksX) * canvas.width) + 0.5;
      ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height);
    }
    for (let j = 1; j < plan.chunksZ; j++) {
      const y = Math.round((j / plan.chunksZ) * canvas.height) + 0.5;
      ctx.moveTo(0, y); ctx.lineTo(canvas.width, y);
    }
    ctx.stroke();
  }
}