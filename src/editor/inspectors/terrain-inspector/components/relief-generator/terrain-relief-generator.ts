import {
  ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild,
} from '@angular/core';
import {
  formatReliefValue, matchingReliefPreset, RELIEF_GROUPS, RELIEF_PRESETS, ReliefField,
  reliefFrom, reliefPreview, withPreset,
} from '@editor/scene/terrain-generator';
import { cloneBiomeOptions, generateRelief, gridArea } from 'omega-game-engine';
import { Subscription } from 'rxjs';
import { TerrainInspectorStateService } from '../../terrain-inspector.state';
import { tr } from '../../terrain-inspector.utils';
import { TerrainBiomeEditor } from '../biome-editor/terrain-biome-editor';
import { RangeFillDirective } from '@editor/directives/range-fill.directive';

/** Procedural relief generator section (preview, presets, seed, sliders, biomes, generate actions). */
@Component({
  selector: 'editor-terrain-relief-generator',
  imports: [RangeFillDirective, TerrainBiomeEditor],
  templateUrl: './terrain-relief-generator.html',
  styleUrl: './terrain-relief-generator.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainReliefGenerator implements OnInit, OnDestroy {
  protected readonly tr = tr;
  protected readonly reliefGroups = RELIEF_GROUPS;
  protected readonly reliefPresets = RELIEF_PRESETS;
  protected readonly formatRelief = formatReliefValue;

  previewRange = '';

  private previewEl?: HTMLCanvasElement;
  private previewFrame = 0;
  private previewSub?: Subscription;

  @ViewChild('preview') set previewCanvas(ref: ElementRef<HTMLCanvasElement> | undefined) {
    this.previewEl = ref?.nativeElement;
    if (this.previewEl) this.drawPreview();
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

  get reliefPreset(): string | null {
    return matchingReliefPreset(this.state.relief);
  }

  setRelief(f: ReliefField, e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (!Number.isFinite(v)) return;
    this.state.relief = { ...this.state.relief, [f.key]: f.step >= 1 ? Math.round(v) : v };
    this.state.requestPreview();
  }

  setSeed(e: Event): void {
    const v = Math.round(Number((e.target as HTMLInputElement).value));
    if (Number.isFinite(v)) {
      this.state.relief = { ...this.state.relief, seed: v };
      this.state.requestPreview();
    }
  }

  randomSeed(): void {
    this.state.relief = { ...this.state.relief, seed: Math.floor(Math.random() * 100000) };
    this.state.requestPreview();
  }

  applyReliefPreset(id: string): void {
    this.state.relief = withPreset(this.state.relief, id);
    this.state.requestPreview();
  }

  /** Back to the numbers the ground was last generated with. */
  revertRelief(): void {
    this.state.relief = reliefFrom(this.state.terrain.relief);
    this.state.biomes = this.state.terrain.relief?.biomes ? cloneBiomeOptions(this.state.terrain.relief.biomes) : null;
    this.state.requestPreview();
  }

  /** Keeps the biomes' layers and plants on the terrain without touching the heights. */
  applyBiomeLooks(): void {
    const r = this.state.terrain.relief ?? { ...this.state.relief };
    this.state.terrain.relief = {
      ...r,
      ...(this.state.biomes ? { biomes: cloneBiomeOptions(this.state.biomes) } : { biomes: undefined }),
    };
    if (!this.state.biomes) delete this.state.terrain.relief.biomes;
  }

  /** Replaces every chunk's heights with the relief (one undo step) and keeps its numbers on the terrain. */
  generate(): void {
    const terrain = this.state.terrain;
    terrain.beginStroke('heights');
    for (const c of terrain.grid.all()) terrain.history.save(c);
    generateRelief(terrain.grid, this.state.reliefOptions());
    const er = this.state.erosion;
    if (er?.afterGenerate) er.apply(undefined, true);
    terrain.endStroke();
    terrain.relief = this.state.reliefOptions();
    this.state.notifyHistoryChanged();
  }

  private schedulePreview(): void {
    cancelAnimationFrame(this.previewFrame);
    this.previewFrame = requestAnimationFrame(() => this.drawPreview());
  }

  private drawPreview(): void {
    if (!this.state.terrain.grid.count || !this.previewEl) return;
    const area = gridArea(this.state.terrain.grid);
    const overrides = this.state.terrain.grid.biomeOverrides();
    const p = reliefPreview(this.state.relief, area, this.previewEl.width, this.state.biomes, overrides);
    this.previewEl.getContext('2d')?.putImageData(
      new ImageData(p.rgba as Uint8ClampedArray<ArrayBuffer>, p.size, p.size),
      0,
      0,
    );
    this.previewRange = tr('preview.range', { p: p.min.toFixed(0), p1: p.max.toFixed(0) });
    this.cdr.detectChanges();
  }
}
