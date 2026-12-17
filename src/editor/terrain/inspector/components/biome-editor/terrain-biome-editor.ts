import {
  ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild,
} from '@angular/core';
import { ChipToggleItem, ChipToggleList } from '@editor/inspectors/controls/chip-toggle-list/chip-toggle-list';
import { ReliefField, ReliefOptions } from '@editor/terrain/relief/terrain-generator';
import { cloneBiomeOptions, gridArea, MAX_BIOMES, TerrainBiome } from 'omega-game-engine';
import { Subscription } from 'rxjs';
import { TerrainInspectorStateService } from '../../terrain-inspector.state';
import { tr } from '../../terrain-inspector.utils';
import { ColorFieldDirective } from '@editor/shared/directives/color-field.directive';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { BiomeField, BIOME_FIELDS, BiomeEditor } from '@editor/terrain/relief/biome-editor';
import { ReliefPreviewRenderer } from '@editor/terrain/relief/relief-preview-renderer';
import { HexColor } from '../../../../../shared/hex-color';

/** Biome configuration section embedded inside the relief generator. */
@Component({
  selector: 'editor-terrain-biome-editor',
  imports: [ColorFieldDirective, RangeFillDirective, ChipToggleList],
  templateUrl: './terrain-biome-editor.html',
  styleUrl: './terrain-biome-editor.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainBiomeEditor implements OnInit, OnDestroy {
  protected readonly tr = tr;
  protected readonly fromHex = HexColor.toRgb;
  protected readonly biomeFields = BIOME_FIELDS;
  protected readonly maxBiomes = MAX_BIOMES;

  private biomeBarEl?: HTMLCanvasElement;
  private biomeMapEl?: HTMLCanvasElement;
  private previewFrame = 0;
  private previewSub?: Subscription;

  /**
   * @type {ElementRef<HTMLCanvasElement> | undefined}
   * Reference to the biome bar canvas element.
   */
  @ViewChild('biomeBar') set biomeBarCanvas(ref: ElementRef<HTMLCanvasElement> | undefined) {
    this.biomeBarEl = ref?.nativeElement;
    if (this.biomeBarEl) this.schedulePreview();
  }

  /**
   * @type {ElementRef<HTMLCanvasElement> | undefined}
   * Reference to the biome map canvas element.
   */
  @ViewChild('biomeMap') set biomeMapCanvas(ref: ElementRef<HTMLCanvasElement> | undefined) {
    this.biomeMapEl = ref?.nativeElement;
    if (this.biomeMapEl) this.schedulePreview();
  }

  /**
   * @param state The service managing the terrain inspector state.
   * @param cdr The ChangeDetectorRef used to manually trigger change detection.
   */
  constructor(
    protected readonly state: TerrainInspectorStateService,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  /**
   * Lifecycle hook called after component initialization. Subscribes to state changes to trigger previews.
   */
  ngOnInit(): void {
    this.previewSub = this.state.previewChanged$.subscribe(() => this.schedulePreview());
  }

  /**
   * Lifecycle hook called before component destruction. Cleans up subscriptions and animation frames.
   */
  ngOnDestroy(): void {
    this.previewSub?.unsubscribe();
    cancelAnimationFrame(this.previewFrame);
  }

  /**
   * @returns {TerrainBiome[]} The current biomes state from the service.
   */
  get biomes() { return this.state.biomes; }
  /**
   * @returns {boolean} True if the biomes section is not folded.
   */
  get biomeListOpen(): boolean { return !this.state.isFolded('biomes'); }

  /**
   * Toggles the visibility of the biome configuration panel.
   */
  toggleBiomes(): void {
    this.state.biomes = this.state.biomes ? null : BiomeEditor.starting();
    this.state.requestPreview();
  }

  /**
   * Sets a specific biome field value based on an input event.
   * @param f The BiomeField to modify.
   * @param e The DOM event from the input element.
   */
  setBiomeField(f: BiomeField, e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (!this.state.biomes || !Number.isFinite(v)) return;
    this.state.biomes = { ...cloneBiomeOptions(this.state.biomes), [f.key]: v };
    this.state.requestPreview();
  }

  /**
   * Formats a biome field value into a readable string, typically for display.
   * @param f The BiomeField structure.
   * @param v The numeric value to format.
   * @returns {string} The formatted string representation of the value.
   */
  formatBiomeField(f: BiomeField, v: number): string {
    return ReliefOptions.format({ ...f, key: 'scale' } as ReliefField, v);
  }

  /**
   * Toggles the fold state of the biome section.
   */
  toggleBiomeList(): void {
    this.state.toggleFold('biomes');
  }

  /**
   * Checks if a specific biome index is currently open for detailed viewing.
   * @param k The index of the biome.
   * @returns {boolean} True if the biome index is in the open set.
   */
  isBiomeOpen(k: number): boolean {
    return this.state.openBiomes.has(k);
  }

  /**
   * Toggles the open state of a specific biome index.
   * @param k The index of the biome to toggle.
   */
  toggleBiome(k: number): void {
    const next = new Set(this.state.openBiomes);
    if (!next.delete(k)) next.add(k);
    this.state.openBiomes = next;
  }

  /**
   * Opens a specific biome index, ensuring the main biome list is open if it isn't already.
   * @param k The index of the biome to open.
   */
  openBiome(k: number): void {
    if (!this.biomeListOpen) this.toggleBiomeList();
    this.state.openBiomes = new Set([...this.state.openBiomes, k]);
  }

  /**
   * Retrieves the 'upTo' value for a biome at a given index, considering the previous biome's range.
   * @param k The index of the biome.
   * @returns {number} The calculated 'upTo' value, defaulting to 0 if invalid.
   */
  biomeFrom(k: number): number {
    return k > 0 && this.state.biomes ? this.state.biomes.biomes[k - 1].upTo : 0;
  }

  /**
   * Generates a summary string for a biome, including its range and key statistics.
   * @param k The index of the biome to summarize.
   * @returns {string} The formatted summary string.
   */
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

  /**
   * Adds a new biome to the current biome configuration.
   */
  addBiome(): void {
    if (!this.state.biomes) return;
    this.state.biomes = BiomeEditor.add(this.state.biomes);
    this.state.openBiomes = new Set([...this.state.openBiomes, this.state.biomes.biomes.length - 1]);
    this.state.requestPreview();
  }

  /**
   * Removes a biome at a specified index, adjusting indices of subsequent biomes.
   * @param k The index of the biome to remove.
   */
  removeBiome(k: number): void {
    if (!this.state.biomes) return;
    this.state.openBiomes = new Set(
      [...this.state.openBiomes].filter((i) => i !== k).map((i) => (i > k ? i - 1 : i)),
    );
    this.state.biomes = BiomeEditor.remove(this.state.biomes, k);
    if (this.state.biomeBrush !== null && this.state.biomeBrush >= this.state.biomes.biomes.length) {
      this.state.biomeBrush = -1;
    }
    this.state.requestPreview();
  }

  /**
   * Edits a specific biome by applying partial updates to its properties.
   * @param k The index of the biome to edit.
   * @param change A partial object containing the fields to change.
   */
  editBiome(k: number, change: Partial<TerrainBiome>): void {
    if (!this.state.biomes) return;
    this.state.biomes = BiomeEditor.update(this.state.biomes, k, change);
    this.state.requestPreview();
  }

  /**
   * Sets the 'upTo', 'trees', or 'grass' value for a biome at a given index based on input.
   * @param k The index of the biome.
   * @param key The field key ('upTo', 'trees', or 'grass').
   * @param e The DOM event from the input element.
   */
  setBiomeNumber(k: number, key: 'upTo' | 'trees' | 'grass', e: Event): void {
    const v = Number((e.target as HTMLInputElement).value) / 100;
    if (Number.isFinite(v)) this.editBiome(k, { [key]: v });
  }

  /**
   * Generates an array of ChipToggleItem objects representing the layers associated with a biome.
   * @param b The TerrainBiome object for which to generate layer items.
   * @returns {ChipToggleItem[]} An array of layer toggle items.
   */
  biomeLayerItems(b: TerrainBiome): ChipToggleItem[] {
    return this.state.layers.map((l, i) => ({
      label: l.name,
      active: BiomeEditor.hasLayer(b, i),
      disabled: i === 0,
      title: i === 0 ? tr('title.base_layer_under_every_biome') : l.name,
    }));
  }

  /**
   * Toggles the activation state of a specific layer within a biome.
   * @param k The index of the biome.
   * @param layer The index of the layer to toggle.
   */
  toggleBiomeLayer(k: number, layer: number): void {
    if (!this.state.biomes) return;
    this.state.biomes = BiomeEditor.toggleLayer(this.state.biomes, k, layer, this.state.layers.length);
  }

  /**
   * Schedules a preview redraw using requestAnimationFrame.
   */
  private schedulePreview(): void {
    cancelAnimationFrame(this.previewFrame);
    this.previewFrame = requestAnimationFrame(() => this.drawPreview());
  }

  /**
   * Executes the actual drawing of the biome map and biome bar previews.
   */
  private drawPreview(): void {
    if (!this.state.biomes || !this.state.terrain.grid.count) return;
    const area = gridArea(this.state.terrain.grid);
    const overrides = this.state.terrain.grid.biomeOverrides();
    if (this.biomeMapEl) {
      const m = ReliefPreviewRenderer.relief(this.state.relief, area, this.biomeMapEl.width, this.state.biomes, overrides, true);
      this.biomeMapEl.getContext('2d')?.putImageData(
        new ImageData(m.rgba as Uint8ClampedArray<ArrayBuffer>, m.size, m.size),
        0,
        0,
      );
    }
    if (this.biomeBarEl) {
      const bar = ReliefPreviewRenderer.biomeBar(this.state.biomes, this.biomeBarEl.width);
      this.biomeBarEl.getContext('2d')?.putImageData(
        new ImageData(bar as Uint8ClampedArray<ArrayBuffer>, this.biomeBarEl.width, 1),
        0,
        0,
      );
    }
    this.cdr.detectChanges();
  }
}