import {
  ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild,
} from '@angular/core';
import { ChipToggleItem, ChipToggleList } from '@editor/components/inspector-components/chip-toggle-list/chip-toggle-list';
import {
  addBiome, BIOME_FIELDS, biomeBar, BiomeField, biomeHasLayer, formatReliefValue, ReliefField,
  reliefPreview, removeBiome, setBiome, startingBiomes, toggleBiomeLayer,
} from '@editor/scene/terrain-generator';
import { cloneBiomeOptions, gridArea, MAX_BIOMES, TerrainBiome } from 'omega-game-engine';
import { Subscription } from 'rxjs';
import { TerrainInspectorStateService } from '../../terrain-inspector.state';
import { fromHex, tr } from '../../terrain-inspector.utils';
import { RangeFillDirective } from '@editor/directives/range-fill.directive';

/** Biome configuration section embedded inside the relief generator. */
@Component({
  selector: 'editor-terrain-biome-editor',
  imports: [RangeFillDirective, ChipToggleList],
  templateUrl: './terrain-biome-editor.html',
  styleUrl: './terrain-biome-editor.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainBiomeEditor implements OnInit, OnDestroy {
  protected readonly tr = tr;
  protected readonly fromHex = fromHex;
  protected readonly biomeFields = BIOME_FIELDS;
  protected readonly maxBiomes = MAX_BIOMES;

  private biomeBarEl?: HTMLCanvasElement;
  private biomeMapEl?: HTMLCanvasElement;
  private previewFrame = 0;
  private previewSub?: Subscription;

  @ViewChild('biomeBar') set biomeBarCanvas(ref: ElementRef<HTMLCanvasElement> | undefined) {
    this.biomeBarEl = ref?.nativeElement;
    if (this.biomeBarEl) this.schedulePreview();
  }

  @ViewChild('biomeMap') set biomeMapCanvas(ref: ElementRef<HTMLCanvasElement> | undefined) {
    this.biomeMapEl = ref?.nativeElement;
    if (this.biomeMapEl) this.schedulePreview();
  }

  constructor(
    protected readonly state: TerrainInspectorStateService,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.previewSub = this.state.previewChanged$.subscribe(() => this.schedulePreview());
  }

  ngOnDestroy(): void {
    this.previewSub?.unsubscribe();
    cancelAnimationFrame(this.previewFrame);
  }

  get biomes() { return this.state.biomes; }
  get biomeListOpen(): boolean { return !this.state.isFolded('biomes'); }

  toggleBiomes(): void {
    this.state.biomes = this.state.biomes ? null : startingBiomes();
    this.state.requestPreview();
  }

  setBiomeField(f: BiomeField, e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (!this.state.biomes || !Number.isFinite(v)) return;
    this.state.biomes = { ...cloneBiomeOptions(this.state.biomes), [f.key]: v };
    this.state.requestPreview();
  }

  formatBiomeField(f: BiomeField, v: number): string {
    return formatReliefValue({ ...f, key: 'scale' } as ReliefField, v);
  }

  toggleBiomeList(): void {
    this.state.toggleFold('biomes');
  }

  isBiomeOpen(k: number): boolean {
    return this.state.openBiomes.has(k);
  }

  toggleBiome(k: number): void {
    const next = new Set(this.state.openBiomes);
    if (!next.delete(k)) next.add(k);
    this.state.openBiomes = next;
  }

  openBiome(k: number): void {
    if (!this.biomeListOpen) this.toggleBiomeList();
    this.state.openBiomes = new Set([...this.state.openBiomes, k]);
  }

  biomeFrom(k: number): number {
    return k > 0 && this.state.biomes ? this.state.biomes.biomes[k - 1].upTo : 0;
  }

  biomeSummary(k: number): string {
    const b = this.state.biomes?.biomes[k];
    if (!b) return '';
    const last = k === (this.state.biomes?.biomes.length ?? 0) - 1;
    const range = `${(this.biomeFrom(k) * 100).toFixed(0)}–${last ? 100 : (b.upTo * 100).toFixed(0)}%`;
    return tr('biome.summary', {
      range,
      value1: (b.trees * 100).toFixed(0),
      value2: (b.grass * 100).toFixed(0),
    });
  }

  addBiome(): void {
    if (!this.state.biomes) return;
    this.state.biomes = addBiome(this.state.biomes);
    this.state.openBiomes = new Set([...this.state.openBiomes, this.state.biomes.biomes.length - 1]);
    this.state.requestPreview();
  }

  removeBiome(k: number): void {
    if (!this.state.biomes) return;
    this.state.openBiomes = new Set(
      [...this.state.openBiomes].filter((i) => i !== k).map((i) => (i > k ? i - 1 : i)),
    );
    this.state.biomes = removeBiome(this.state.biomes, k);
    if (this.state.biomeBrush !== null && this.state.biomeBrush >= this.state.biomes.biomes.length) {
      this.state.biomeBrush = -1;
    }
    this.state.requestPreview();
  }

  editBiome(k: number, change: Partial<TerrainBiome>): void {
    if (!this.state.biomes) return;
    this.state.biomes = setBiome(this.state.biomes, k, change);
    this.state.requestPreview();
  }

  setBiomeNumber(k: number, key: 'upTo' | 'trees' | 'grass', e: Event): void {
    const v = Number((e.target as HTMLInputElement).value) / 100;
    if (Number.isFinite(v)) this.editBiome(k, { [key]: v });
  }

  biomeLayerItems(b: TerrainBiome): ChipToggleItem[] {
    return this.state.layers.map((l, i) => ({
      label: l.name,
      active: biomeHasLayer(b, i),
      disabled: i === 0,
      title: i === 0 ? tr('title.base_layer_under_every_biome') : l.name,
    }));
  }

  toggleBiomeLayer(k: number, layer: number): void {
    if (!this.state.biomes) return;
    this.state.biomes = toggleBiomeLayer(this.state.biomes, k, layer, this.state.layers.length);
  }

  private schedulePreview(): void {
    cancelAnimationFrame(this.previewFrame);
    this.previewFrame = requestAnimationFrame(() => this.drawPreview());
  }

  private drawPreview(): void {
    if (!this.state.biomes || !this.state.terrain.grid.count) return;
    const area = gridArea(this.state.terrain.grid);
    const overrides = this.state.terrain.grid.biomeOverrides();
    if (this.biomeMapEl) {
      const m = reliefPreview(this.state.relief, area, this.biomeMapEl.width, this.state.biomes, overrides, true);
      this.biomeMapEl.getContext('2d')?.putImageData(
        new ImageData(m.rgba as Uint8ClampedArray<ArrayBuffer>, m.size, m.size),
        0,
        0,
      );
    }
    if (this.biomeBarEl) {
      const bar = biomeBar(this.state.biomes, this.biomeBarEl.width);
      this.biomeBarEl.getContext('2d')?.putImageData(
        new ImageData(bar as Uint8ClampedArray<ArrayBuffer>, this.biomeBarEl.width, 1),
        0,
        0,
      );
    }
    this.cdr.detectChanges();
  }
}
