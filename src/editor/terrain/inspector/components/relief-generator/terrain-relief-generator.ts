import {
  ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild,
} from '@angular/core';
import { RELIEF_GROUPS, RELIEF_PRESETS, ReliefField, ReliefOptions } from '@editor/terrain/relief/relief-options';
import { Biomes, Heightmaps } from 'omega-game-engine';
import { FrameJob } from '@editor/terrain/jobs/frame-job';
import { TerrainReliefMaskSection } from '../relief-mask-section/terrain-relief-mask-section';
import { Subscription } from 'rxjs';
import { TerrainInspectorStateService } from '../../terrain-inspector.state';
import { tr } from '../../terrain-labels';
import { TerrainBiomeEditor } from '../biome-editor/terrain-biome-editor';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { ReliefPreviewRenderer } from '@editor/terrain/relief/relief-preview-renderer';
import { ReliefJob } from '@editor/terrain/jobs/relief-job';
import { ErosionJob } from '@editor/terrain/jobs/erosion-job';

/**
 * Procedural relief generator section (preview, presets, seed, sliders, biomes, generate actions).
 * This component manages the UI and logic for generating and previewing terrain relief based on user inputs.
 */
@Component({
  selector: 'editor-terrain-relief-generator',
  imports: [RangeFillDirective, TerrainBiomeEditor, TerrainReliefMaskSection],
  templateUrl: './terrain-relief-generator.html',
  styleUrl: './terrain-relief-generator.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainReliefGenerator implements OnInit, OnDestroy {
  protected readonly tr = tr;
  protected readonly reliefGroups = RELIEF_GROUPS;
  protected readonly reliefPresets = RELIEF_PRESETS;
  protected readonly formatRelief = ReliefOptions.format;

  previewRange = '';

  private previewEl?: HTMLCanvasElement;
  private previewFrame = 0;
  private previewSub?: Subscription;

  /**
   * @param ref The ElementRef pointing to the canvas element used for preview.
   */
  @ViewChild('preview') set previewCanvas(ref: ElementRef<HTMLCanvasElement> | undefined) {
    this.previewEl = ref?.nativeElement;
    if (this.previewEl) this.drawPreview();
  }

  /**
   * @param state The service holding the current state of the terrain inspector.
   * @param cdr The ChangeDetectorRef used to manually trigger change detection.
   */
  constructor(
    protected readonly state: TerrainInspectorStateService,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  /**
   * Initializes the component by subscribing to state changes to trigger preview updates.
   */
  ngOnInit(): void {
    this.previewSub = this.state.previewChanged$.subscribe(() => this.schedulePreview());
  }

  /**
   * Cleans up resources by unsubscribing from state changes and cancelling any pending animation frames.
   */
  ngOnDestroy(): void {
    this.previewSub?.unsubscribe();
    cancelAnimationFrame(this.previewFrame);
  }

  /**
   * Retrieves the name of the matching relief preset based on the current state's relief values.
   * @returns The name of the matching preset, or null if none matches.
   */
  get reliefPreset(): string | null {
    return ReliefOptions.matchingPreset(this.state.relief);
  }

  /**
   * Sets a specific relief field value based on user input from an HTML element.
   * @param f The ReliefField defining the field being modified.
   * @param e The event object from the input change.
   */
  setRelief(f: ReliefField, e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (!Number.isFinite(v)) return;
    this.state.relief = { ...this.state.relief, [f.key]: f.step >= 1 ? Math.round(v) : v };
    this.state.requestPreview();
  }

  /**
   * Sets the terrain generation seed based on user input.
   * @param e The event object from the input change.
   */
  setSeed(e: Event): void {
    const v = Math.round(Number((e.target as HTMLInputElement).value));
    if (Number.isFinite(v)) {
      this.state.relief = { ...this.state.relief, seed: v };
      this.state.requestPreview();
    }
  }

  /**
   * Generates a new random seed for the terrain generation.
   */
  randomSeed(): void {
    this.state.relief = { ...this.state.relief, seed: Math.floor(Math.random() * 100000) };
    this.state.requestPreview();
  }

  /**
   * Applies a predefined relief preset to the current relief settings.
   * @param id The ID of the preset to apply.
   */
  applyReliefPreset(id: string): void {
    this.state.relief = ReliefOptions.withPreset(this.state.relief, id);
    this.state.requestPreview();
  }

  /**
   * Reverts the terrain relief to the values recorded from the last successful terrain generation.
   * Also restores biome options if they were previously set.
   */
  revertRelief(): void {
    this.state.relief = ReliefOptions.from(this.state.terrain.relief);
    this.state.biomes = this.state.terrain.relief?.biomes ? Biomes.clone(this.state.terrain.relief.biomes) : null;
    this.state.requestPreview();
  }

  /**
   * Keeps the biomes' layers and plants on the terrain without modifying the height values.
   */
  applyBiomeLooks(): void {
    const r = this.state.terrain.relief ?? { ...this.state.relief };
    this.state.terrain.relief = {
      ...r,
      ...(this.state.biomes ? { biomes: Biomes.clone(this.state.biomes) } : { biomes: undefined }),
    };
    if (!this.state.biomes) delete this.state.terrain.relief.biomes;
  }

  /**
   * Generates the terrain relief based on the current settings, a slice a frame.
   * One undo step holds it and the erosion after it (when the erosion says so).
   * With the mask on, it acts only where the mask is painted, blended by it.
   * Cancelled, it is undone.
   */
  async generate(): Promise<void> {
    if (this.state.busy) return;
    const terrain = this.state.terrain;
    const options = this.state.reliefOptions();
    const mask = this.state.activeMask();
    const er = this.state.erosion;
    const rules = er?.afterGenerate ? structuredClone(er.rules) : null;
    terrain.beginStroke('heights');
    terrain.keepRelief();
    for (const c of terrain.grid.all()) terrain.history.save(c);
    let ok = false;
    try {
      ok = await this.state.runJob('generate', FrameJob.chain([
        { weight: 1, steps: () => new ReliefJob(terrain.grid, options, mask).steps() },
        ...(rules ? [{ weight: 2, steps: () => new ErosionJob(terrain, rules, mask).steps() }] : []),
      ]));
    } finally {
      if (ok) {
        terrain.relief = options;
        terrain.endStroke();
      } else terrain.cancelStroke();
    }
    this.state.notifyHistoryChanged();
    this.state.notifySceneEdited();
  }

  /** Stops the generator (what it did so far is undone). */
  cancel(): void {
    this.state.cancelJob();
  }

  /**
   * Schedules the drawing of the preview frame using requestAnimationFrame for smooth rendering.
   */
  private schedulePreview(): void {
    cancelAnimationFrame(this.previewFrame);
    this.previewFrame = requestAnimationFrame(() => this.drawPreview());
  }

  /**
   * Draws the current terrain relief preview onto the canvas element.
   * Updates the preview range display after drawing.
   */
  private drawPreview(): void {
    if (!this.state.terrain.grid.count || !this.previewEl) return;
    const area = Heightmaps.areaOf(this.state.terrain.grid);
    const grid = this.state.terrain.grid;
    const overrides = grid.biomeOverrides();
    const mask = this.state.activeMask();
    const blend = mask ? { weight: (x: number, z: number) => mask.at(grid, x, z), current: (x: number, z: number) => grid.heightAt(x, z) } : null;
    const p = ReliefPreviewRenderer.relief(this.state.relief, area, this.previewEl.width, this.state.biomes, overrides, false, blend);
    this.previewEl.getContext('2d')?.putImageData(
      new ImageData(p.rgba as Uint8ClampedArray<ArrayBuffer>, p.size, p.size),
      0,
      0,
    );
    this.previewRange = tr('preview.range', { p: p.min.toFixed(0), p1: p.max.toFixed(0) });
    this.cdr.detectChanges();
  }
}