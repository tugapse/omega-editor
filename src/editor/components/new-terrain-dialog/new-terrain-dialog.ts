import { ChangeDetectionStrategy, Component, computed, effect, HostListener, inject, signal } from '@angular/core';
import {
  clampNewTerrain, MAX_NEW_TERRAIN_CHUNKS, MAX_NEW_TERRAIN_SIDE, NEW_TERRAIN_CHUNK_SIZES, NEW_TERRAIN_DEFAULT, NEW_TERRAIN_RESOLUTIONS,
  NewTerrainOptions,
} from '@editor/scene/terrain-factory';
import { TerrainDialogService } from '@editor/services/terrain-dialog.service';
import { scoped } from '../../../i18n/i18n';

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
  readonly open = computed(() => this.dialog.request() !== null);
  readonly options = signal<NewTerrainOptions>({ ...NEW_TERRAIN_DEFAULT });
  readonly chunkSizes = NEW_TERRAIN_CHUNK_SIZES;
  readonly resolutions = NEW_TERRAIN_RESOLUTIONS;
  readonly maxSide = MAX_NEW_TERRAIN_SIDE;
  readonly maxChunks = MAX_NEW_TERRAIN_CHUNKS;

  readonly width = computed(() => this.options().chunkSize * this.options().chunksX);
  readonly depth = computed(() => this.options().chunkSize * this.options().chunksZ);
  readonly count = computed(() => this.options().chunksX * this.options().chunksZ);
  readonly spacing = computed(() => this.options().chunkSize / this.options().resolution);
  readonly heavy = computed(() => this.count() * (this.options().resolution / 128) ** 2 > 64);

  constructor() {
    effect(() => {
      const r = this.dialog.request();
      if (r) this.options.set(clampNewTerrain(r));
    });
  }

  set(key: keyof NewTerrainOptions, e: Event): void {
    const v = Number((e.target as HTMLInputElement | HTMLSelectElement).value);
    this.options.set(clampNewTerrain({ ...this.options(), [key]: v }));
  }

  /** Clicked in the grid picker: that many blocks across and deep. */
  pick(x: number, z: number): void {
    this.options.set(clampNewTerrain({ ...this.options(), chunksX: x, chunksZ: z }));
  }

  range(n: number): number[] { return Array.from({ length: n }, (_, i) => i + 1); }

  formatMetres(m: number): string { return m >= 1000 ? `${(m / 1000).toFixed(m % 1000 ? 2 : 0)} km` : `${m} m`; }

  create(): void { this.dialog.respond(clampNewTerrain(this.options())); }
  cancel(): void { this.dialog.respond(null); }

  @HostListener('document:keydown', ['$event'])
  onKey(e: KeyboardEvent): void {
    if (!this.open()) return;
    if (e.key === 'Escape') { e.preventDefault(); this.cancel(); }
    else if (e.key === 'Enter' && !(e.target instanceof HTMLSelectElement)) { e.preventDefault(); this.create(); }
  }
}
