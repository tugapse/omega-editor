import { ChangeDetectionStrategy, Component, computed, effect, ElementRef, HostListener, inject, signal, viewChild } from '@angular/core';
import { heightmapToRgba } from 'omega-game-engine';
import {
  HeightmapTerrainOptions, LoadedHeightmap, loadHeightmapFile, MAX_HEIGHTMAP_CHUNKS, pickHeightmapFile, planHeightmapTerrain,
} from '@editor/scene/terrain-factory';
import { TerrainDialogService } from '@editor/services/terrain-dialog.service';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.heightmap_terrain_dialog');

/** Longest side of the preview (CSS px). */
const PREVIEW = 260;

/**
 * The popup for a terrain from a heightmap: the image with the chunks it
 * would get drawn over it, its width, the heights of black and white and the
 * smoothing. Another file can be picked from it.
 */
@Component({
  selector: 'editor-heightmap-terrain-dialog',
  templateUrl: './heightmap-terrain-dialog.html',
  styleUrls: ['../new-terrain-dialog/new-terrain-dialog.scss', './heightmap-terrain-dialog.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeightmapTerrainDialog {
  protected readonly tr = tr;

  private readonly dialog = inject(TerrainDialogService);
  readonly open = computed(() => this.dialog.heightmapRequest() !== null);
  readonly loaded = signal<LoadedHeightmap | null>(null);
  readonly options = signal<HeightmapTerrainOptions>({ width: 512, minHeight: 0, maxHeight: 100, smooth: true });
  readonly error = signal('');
  readonly busy = signal(false);
  readonly maxChunks = MAX_HEIGHTMAP_CHUNKS;

  readonly plan = computed(() => {
    const l = this.loaded();
    return l ? planHeightmapTerrain(l.map, this.options()) : null;
  });
  readonly depth = computed(() => {
    const p = this.plan();
    return p ? p.settings.size * p.chunksZ : 0;
  });

  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('preview');
  /** The image at its own size, made once a file. */
  private picture: HTMLCanvasElement | null = null;

  constructor() {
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

  setNumber(key: 'width' | 'minHeight' | 'maxHeight', e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (!Number.isFinite(v)) return;
    this.options.set({ ...this.options(), [key]: key === 'width' ? Math.max(16, v) : v });
  }

  toggleSmooth(): void { this.options.set({ ...this.options(), smooth: !this.options().smooth }); }

  async chooseFile(): Promise<void> {
    const file = await pickHeightmapFile();
    if (!file) return;
    this.busy.set(true);
    try {
      const loaded = await loadHeightmapFile(file);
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

  formatMetres(m: number): string { return m >= 1000 ? `${(m / 1000).toFixed(2)} km` : `${Math.round(m)} m`; }

  create(): void {
    const loaded = this.loaded();
    if (!loaded || this.busy()) return;
    this.dialog.respondHeightmap({ loaded, options: { ...this.options() } });
  }

  cancel(): void { this.dialog.respondHeightmap(null); }

  @HostListener('document:keydown', ['$event'])
  onKey(e: KeyboardEvent): void {
    if (!this.open()) return;
    if (e.key === 'Escape') { e.preventDefault(); this.cancel(); }
    else if (e.key === 'Enter') { e.preventDefault(); this.create(); }
  }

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

  private draw(canvas: HTMLCanvasElement | undefined, loaded: LoadedHeightmap | null, plan: ReturnType<typeof planHeightmapTerrain> | null): void {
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
