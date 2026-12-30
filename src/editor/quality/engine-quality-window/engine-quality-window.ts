import {
  effect, AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, inject, NgZone, OnDestroy, untracked, ViewChild,
} from '@angular/core';
import { AntiAliasing, CloudQuality, PostQuality, QualityOverrides, RenderQuality, ReflectionQuality, SHADOW_BUDGET, ShadowFilter, ShadowMapSize } from 'omega-game-engine';
import { FrameStatsService } from '@editor/viewport/engine-stats/frame-stats.service';
import { EngineQualityService, QualityMode } from '@editor/quality/engine-quality.service';
import { ProjectQualityService } from '@editor/quality/project-quality.service';
import { ViewQuality } from '@editor/quality/view-quality';
import { QUALITIES, SceneQuality, SceneQualityKey } from '@editor/quality/quality-model';
import { PreviewQuality } from '@editor/quality/preview-quality';
import { SceneQualityEditor } from '@editor/quality/scene-quality-editor';
import { QualityProfilesBar } from './quality-profiles-bar/quality-profiles-bar';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.engine_quality_window');

/**
 * Defines the operational mode for the quality settings window.
 * @readonly
 * @enum {string}
 */

/**
 * Represents a single configurable setting field within the quality window.
 */
interface Option {
  value: number;
  label: string;
}

/**
 * One setting. In scene mode it edits `scene` (the scene's value); in preview
 * mode `preview` (an override: a multiplier shown as %, or a replacement).
 */
export interface QualityField {
  label: string;
  hint: string;
  /** What it costs: GPU, CPU or memory. */
  cost: string;
  kind: 'range' | 'toggle' | 'select';
  options?: Option[];
  /** Absent: scenes have none, only the overrides. */
  scene?: { key: SceneQualityKey; min?: number; max?: number; step?: number; unit?: string; /** Shown × this (100 for %). */ factor?: number };
  preview?: { key: keyof QualityOverrides; min?: number; max?: number; step?: number; unit?: string; factor?: number };
}

/**
 * Groups related quality fields together in the UI.
 */
interface QualityGroup {
  id: string;
  label: string;
  fields: QualityField[];
}

const MAP_SIZES: Option[] = [
  { value: ShadowMapSize.Small, label: '1024²' },
  { value: ShadowMapSize.Medium, label: '2048²' },
  { value: ShadowMapSize.Large, label: '4096²' },
];
const FILTERS: Option[] = [
  { value: ShadowFilter.Hard, get label() { return tr('group.shadow_filter_hard'); } },
  { value: ShadowFilter.Soft, get label() { return tr('group.shadow_filter_soft'); } },
  { value: ShadowFilter.Softer, get label() { return tr('group.shadow_filter_softer'); } },
];

const REFLECTIONS: Option[] = [
  { value: ReflectionQuality.Sky, get label() { return tr('group.reflections_sky'); } },
  { value: ReflectionQuality.Probes, get label() { return tr('group.reflections_probes'); } },
  { value: ReflectionQuality.Screen, get label() { return tr('group.reflections_screen'); } },
  { value: ReflectionQuality.Fine, get label() { return tr('group.reflections_fine'); } },
];

const CLOUDS: Option[] = [
  { value: CloudQuality.Flat, get label() { return tr('group.clouds_flat'); } },
  { value: CloudQuality.Volume, get label() { return tr('group.clouds_volume'); } },
  { value: CloudQuality.Fine, get label() { return tr('group.clouds_fine'); } },
];

const EFFECTS: Option[] = [
  { value: PostQuality.Off, get label() { return tr('group.effects_off'); } },
  { value: PostQuality.Essential, get label() { return tr('group.effects_essential'); } },
  { value: PostQuality.Light, get label() { return tr('group.effects_light'); } },
  { value: PostQuality.Full, get label() { return tr('group.effects_full'); } },
];

const ANTI_ALIASING: Option[] = [
  { value: AntiAliasing.None, get label() { return tr('group.anti_aliasing_none'); } },
  { value: AntiAliasing.Fxaa, get label() { return tr('group.anti_aliasing_fxaa'); } },
  { value: AntiAliasing.Msaa, get label() { return tr('group.anti_aliasing_msaa'); } },
];

/**
 * Defines all predefined groups of quality settings available in the editor.
 * @type {QualityGroup[]}
 */
export const QUALITY_GROUPS: QualityGroup[] = [
  {
    id: 'resolution', get label() { return tr('group.resolution'); }, fields: [
      {
        get label() { return tr('group.resolution'); }, cost: 'GPU', kind: 'range',
        get hint() { return tr('group.resolution_hint'); },
        scene: { key: 'renderScale', min: 25, max: 200, step: 5, unit: '%', factor: 100 },
        preview: { key: 'renderScale', min: 25, max: 100, step: 5, get unit() { return tr('group.render_scale_unit'); }, factor: 100 },
      },
      {
        get label() { return tr('group.dynamic_resolution'); }, cost: 'GPU', kind: 'toggle',
        get hint() { return tr('group.dynamic_resolution_hint'); },
        scene: { key: 'dynamicResolution' }, preview: { key: 'dynamicResolution' },
      },
      {
        get label() { return tr('group.target_fps'); }, cost: '—', kind: 'range',
        get hint() { return tr('group.target_fps_hint'); },
        scene: { key: 'targetFrameRate', min: 15, max: 120, step: 1, unit: 'FPS' },
      },
    ],
  },
  {
    id: 'shadows', get label() { return tr('group.shadows'); }, fields: [
      {
        get label() { return tr('group.shadows'); }, cost: 'GPU', kind: 'toggle',
        get hint() { return tr('group.shadows_hint'); },
        scene: { key: 'shadowsEnabled' }, preview: { key: 'shadows' },
      },
      {
        get label() { return tr('group.distance'); }, cost: 'GPU', kind: 'range',
        get hint() { return tr('group.distance_hint'); },
        scene: { key: 'shadowDistance', min: 5, max: 500, step: 5, unit: 'm' },
        preview: { key: 'shadowDistance', min: 10, max: 200, step: 5, get unit() { return tr('group.render_scale_unit'); }, factor: 100 },
      },
      {
        get label() { return tr('group.shadow_map'); }, get cost() { return tr('group.shadow_map_cost'); }, kind: 'select', options: MAP_SIZES,
        get hint() { return tr('group.shadow_map_hint'); },
        scene: { key: 'shadowMapSize' }, preview: { key: 'shadowMapSize' },
      },
      {
        get label() { return tr('group.filter'); }, cost: 'GPU', kind: 'select', options: FILTERS,
        get hint() { return tr('group.filter_hint'); },
        scene: { key: 'shadowFilter' }, preview: { key: 'shadowFilter' },
      },
      {
        get label() { return tr('group.spot_shadows'); }, cost: 'GPU', kind: 'range',
        get hint() { return tr('group.spot_shadows_hint'); },
        scene: { key: 'maxSpotShadows', min: 0, max: SHADOW_BUDGET.spot, step: 1 }, preview: { key: 'maxSpotShadows', min: 0, max: SHADOW_BUDGET.spot, step: 1 },
      },
      {
        get label() { return tr('group.point_shadows'); }, cost: 'GPU', kind: 'range',
        get hint() { return tr('group.point_shadows_hint'); },
        scene: { key: 'maxPointShadows', min: 0, max: SHADOW_BUDGET.point, step: 1 }, preview: { key: 'maxPointShadows', min: 0, max: SHADOW_BUDGET.point, step: 1 },
      },
    ],
  },
  {
    id: 'reflections', get label() { return tr('group.reflections'); }, fields: [
      {
        get label() { return tr('group.reflected'); }, cost: 'GPU', kind: 'select', options: REFLECTIONS,
        get hint() { return tr('group.reflected_hint'); },
        scene: { key: 'reflections' }, preview: { key: 'reflections' },
      },
    ],
  },
  {
    id: 'sky', get label() { return tr('group.sky'); }, fields: [
      {
        get label() { return tr('group.clouds'); }, cost: 'GPU', kind: 'select', options: CLOUDS,
        get hint() { return tr('group.clouds_hint'); },
        scene: { key: 'clouds' }, preview: { key: 'clouds' },
      },
    ],
  },
  {
    id: 'effects', get label() { return tr('group.effects'); }, fields: [
      {
        get label() { return tr('group.anti_aliasing'); }, cost: 'GPU', kind: 'select', options: ANTI_ALIASING,
        get hint() { return tr('group.anti_aliasing_hint'); },
        scene: { key: 'antiAliasing' }, preview: { key: 'antiAliasing' },
      },
      {
        get label() { return tr('group.post_effects'); }, cost: 'GPU', kind: 'select', options: EFFECTS,
        get hint() { return tr('group.post_effects_hint'); },
        scene: { key: 'postEffects' }, preview: { key: 'postEffects' },
      },
    ],
  },
  {
    id: 'terrain', get label() { return tr('group.terrain'); }, fields: [
      {
        get label() { return tr('group.detail_distance'); }, cost: 'GPU', kind: 'range',
        get hint() { return tr('group.detail_distance_hint'); },
        scene: { key: 'terrainDetailDistance', min: 20, max: 1000, step: 10, unit: 'm' },
        preview: { key: 'terrainDetailDistance', min: 20, max: 1000, step: 10, unit: 'm' },
      },
      {
        get label() { return tr('group.level_of_detail'); }, cost: 'GPU, CPU', kind: 'range',
        get hint() { return tr('group.level_of_detail_hint'); },
        scene: { key: 'lodBias', min: 0.25, max: 3, step: 0.05, unit: '×' },
        preview: { key: 'terrainLodBias', min: 25, max: 200, step: 5, get unit() { return tr('group.render_scale_unit'); }, factor: 100 },
      },
      {
        get label() { return tr('group.triplanar'); }, cost: 'GPU', kind: 'toggle',
        get hint() { return tr('group.triplanar_hint'); },
        scene: { key: 'triplanar' }, preview: { key: 'triplanar' },
      },
      {
        get label() { return tr('group.parallax'); }, cost: 'GPU', kind: 'toggle',
        get hint() { return tr('group.parallax_hint'); },
        scene: { key: 'parallax' }, preview: { key: 'parallax' },
      },
    ],
  },
  {
    id: 'vegetation', get label() { return tr('group.vegetation'); }, fields: [
      {
        get label() { return tr('group.grass_distance'); }, cost: 'GPU, CPU', kind: 'range',
        get hint() { return tr('group.grass_distance_hint'); },
        scene: { key: 'grassRadius', min: 10, max: 200, step: 5, unit: 'm' },
        preview: { key: 'grassRadius', min: 10, max: 200, step: 5, get unit() { return tr('group.render_scale_unit'); }, factor: 100 },
      },
      {
        get label() { return tr('group.grass_density'); }, get cost() { return tr('group.shadow_map_cost'); }, kind: 'range',
        get hint() { return tr('group.grass_density_hint'); },
        scene: { key: 'grassDensity', min: 0, max: 8, step: 0.1, unit: '/m²' },
        preview: { key: 'grassDensity', min: 10, max: 200, step: 5, get unit() { return tr('group.render_scale_unit'); }, factor: 100 },
      },
      {
        get label() { return tr('group.tree_density'); }, cost: 'GPU, CPU', kind: 'range',
        get hint() { return tr('group.tree_density_hint'); },
        scene: { key: 'treeDensity', min: 0, max: 1, step: 0.05 },
        preview: { key: 'treeDensity', min: 10, max: 200, step: 5, get unit() { return tr('group.render_scale_unit'); }, factor: 100 },
      },
      {
        get label() { return tr('group.tree_shadows'); }, cost: 'GPU', kind: 'toggle',
        get hint() { return tr('group.tree_shadows_hint'); },
        scene: { key: 'treeShadows' }, preview: { key: 'treeShadows' },
      },
    ],
  },
  {
    id: 'particles', get label() { return tr('group.particles'); }, fields: [
      {
        get label() { return tr('group.particle_density'); }, cost: 'GPU, CPU', kind: 'range',
        get hint() { return tr('group.particle_density_hint'); },
        preview: { key: 'particleDensity', min: 0, max: 200, step: 5, get unit() { return tr('group.render_scale_unit'); }, factor: 100 },
      },
      {
        get label() { return tr('group.soft_particles'); }, cost: 'GPU', kind: 'toggle',
        get hint() { return tr('group.soft_particles_hint'); },
        preview: { key: 'softParticles' },
      },
    ],
  },
];

/**
 * The engine's level of detail, set by eye: the stats strip and frame-time
 * graph on top, then presets and the settings in groups, in two modes: the
 * editor's preview (overrides, this browser only) and the scene's own.
 * @component
 */
@Component({
  selector: 'editor-engine-quality-window',
  imports: [QualityProfilesBar],
  templateUrl: './engine-quality-window.html',
  styleUrl: './engine-quality-window.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EngineQualityWindow implements AfterViewInit, OnDestroy {
  protected readonly tr = tr;

  readonly quality = inject(EngineQualityService);
  readonly profiles = inject(ProjectQualityService);
  readonly frames = inject(FrameStatsService);
  private zone = inject(NgZone);
  private cdr = inject(ChangeDetectorRef);

  @ViewChild('graph') graph?: ElementRef<HTMLCanvasElement>;

  readonly groups = QUALITY_GROUPS;
  readonly qualities = QUALITIES;
  get mode(): QualityMode { return this.quality.mode(); }
  /** Groups folded shut. */
  folded = new Set<string>();
  /**
   * The preset values are compared with: the last one clicked, or the one the
   * values matched when the window opened. With none (preview), the dot marks
   * what is overridden.
   */
  private reference: Record<QualityMode, RenderQuality | null> = { preview: null, profile: null, scene: RenderQuality.High };
  /** The scene's values, read again after every change and twice a second (other tools change them too). */
  sceneValues: SceneQuality | null = null;

  private timer = 0;
  private frame = 0;
  private lastGraph = 0;

  constructor() {
    this.refreshScene();
    // The file may have changed in the explorer since the last time.
    effect(() => {
      if (this.quality.mode() === 'profile') untracked(() => void this.profiles.reload());
    });
    // The view shows the profile being edited.
    effect(() => ViewQuality.edit(this.quality.mode() === 'profile' ? (this.profiles.selected()?.overrides ?? null) : null));
  }

  /**
   * Lifecycle hook called after the component's view has been initialized.
   * Sets up the animation loop for the frame graph and the periodic scene refresh timer.
   */
  ngAfterViewInit(): void {
    this.zone.runOutsideAngular(() => {
      const loop = (t: number) => {
        this.frame = requestAnimationFrame(loop);
        if (t - this.lastGraph >= 100) { this.lastGraph = t; this.drawGraph(); }
      };
      this.frame = requestAnimationFrame(loop);
      this.timer = window.setInterval(() => this.zone.run(() => { this.refreshScene(); this.cdr.markForCheck(); }), 500);
    });
  }

  /**
   * Lifecycle hook called when the component is destroyed.
   * Cleans up the animation frame request and the interval timer.
   */
  ngOnDestroy(): void {
    cancelAnimationFrame(this.frame);
    clearInterval(this.timer);
    ViewQuality.edit(null);
    void this.profiles.flush();
  }

  /**
   * Switches the operational mode of the quality window between 'preview' (overrides) and 'scene' (actual scene values).
   * @param mode The new QualityMode to switch to.
   */
  setMode(mode: QualityMode): void {
    this.quality.mode.set(mode);
    this.refreshScene();
  }

  /**
   * Toggles the collapsed/expanded state of a specific quality group.
   * @param id The ID of the group to toggle.
   */
  toggleGroup(id: string): void {
    if (this.folded.has(id)) this.folded.delete(id); else this.folded.add(id);
  }

  /**
   * Filters the fields of a group based on the current mode.
   * In 'scene' mode, only fields scenes have are shown. In 'preview' mode, only fields with a preview definition are shown.
   * @param group The QualityGroup to filter.
   * @returns An array of QualityField objects relevant to the current mode.
   */
  fieldsFor(group: QualityGroup): QualityField[] {
    return group.fields.filter((f) => (this.mode === 'scene' ? f.scene : f.preview));
  }

  // ---- Values ----

  /**
   * Retrieves the raw value for a field.
   * If in 'scene' mode, returns the scene's value.
   * If in 'preview' mode, returns the override value from the quality service.
   * @param f The QualityField.
   * @returns The raw value (number, boolean, 'mixed', or undefined).
   */
  raw(f: QualityField): number | boolean | 'mixed' | undefined {
    if (this.mode === 'scene') return this.sceneValues?.[f.scene!.key];
    return this.overrides[f.preview!.key] as number | boolean | undefined;
  }

  /**
   * Calculates the value as it should be displayed, applying any scaling factor.
   * @param f The QualityField.
   * @returns The displayed value, rounded to three decimal places, or null if not a number.
   */
  shown(f: QualityField): number | null {
    const v = this.raw(f), spec = this.spec(f);
    if (typeof v !== 'number') return null;
    return Math.round(v * (spec.factor ?? 1) * 1000) / 1000;
  }

  /**
   * Determines the value presented in the slider control.
   * If an override exists, it shows the overridden value. Otherwise, it shows the scene's value or a default.
   * @param f The QualityField.
   * @returns The value to be displayed on the slider.
   */
  sliderValue(f: QualityField): number {
    const shown = this.shown(f);
    if (shown !== null) return shown;
    const spec = this.spec(f);
    if (this.mode !== 'scene') {
      if (spec.factor) return 100;
      const own = f.scene && this.sceneValues?.[f.scene.key];
      if (typeof own === 'number') return own;
    }
    return spec.min ?? 0;
  }

  /**
   * Gets the appropriate specification (scene or preview) for the field based on the current mode.
   * @param f The QualityField.
   * @returns The relevant specification object.
   */
  spec(f: QualityField) {
    return this.mode === 'scene' ? f.scene! : f.preview!;
  }

  /**
   * Checks if the scene has no corresponding value for this field.
   * @param f The QualityField.
   * @returns True if the scene value is undefined.
   */
  missing(f: QualityField): boolean {
    return this.mode === 'scene' && this.raw(f) === undefined;
  }

  /**
   * Checks if the raw value for the field is marked as 'mixed'.
   * @param f The QualityField.
   * @returns True if the raw value is 'mixed'.
   */
  isMixed(f: QualityField): boolean {
    return this.raw(f) === 'mixed';
  }

  /**
   * Determines if the current value differs from the reference preset value.
   * @param f The QualityField.
   * @returns True if the value differs from the reference.
   */
  differs(f: QualityField): boolean {
    const v = this.raw(f), q = this.matching ?? this.reference[this.mode];
    if (q === null) return v !== undefined;
    if (this.mode === 'scene') {
      const want = SceneQualityEditor.presetValue(q, f.scene!.key);
      if (want === undefined || v === undefined || v === 'mixed') return false;
      return typeof v === 'number' ? Math.abs(v - Number(want)) > 1e-6 : v !== want;
    }
    // Preview: unset ("as the scene") is a value too.
    const want = PreviewQuality.preset(q)[f.preview!.key];
    if (v === undefined || want === undefined) return v !== want;
    return typeof v === 'number' ? Math.abs(v - Number(want)) > 1e-6 : v !== want;
  }

  /**
   * Sets the numerical value of a field based on user input from an event.
   * Clamps the value according to the field's specification limits.
   * @param f The QualityField.
   * @param e The DOM event from the input element.
   */
  setNumber(f: QualityField, e: Event): void {
    const input = e.target as HTMLInputElement;
    const shown = Number(input.value);
    if (input.value === '' || !Number.isFinite(shown)) return;
    const spec = this.spec(f);
    const clamped = Math.min(Math.max(shown, spec.min ?? -Infinity), spec.max ?? Infinity);
    this.set(f, clamped / (spec.factor ?? 1));
  }

  /**
   * Sets the toggle state of a field based on user input from an event.
   * @param f The QualityField.
   * @param e The DOM event from the input element.
   */
  setToggle(f: QualityField, e: Event): void {
    const el = e.target as HTMLInputElement | HTMLSelectElement;
    if (el instanceof HTMLInputElement) { this.set(f, el.checked); return; }
    this.set(f, el.value === '' ? undefined : el.value === 'on');
  }

  /**
   * Sets the selected value of a field based on user input from an event.
   * @param f The QualityField.
   * @param e The DOM event from the select element.
   */
  setSelect(f: QualityField, e: Event): void {
    const v = (e.target as HTMLSelectElement).value;
    this.set(f, v === '' ? undefined : Number(v));
  }

  /**
   * Resets a field in preview mode back to "as the scene" (i.e., undefined override).
   * @param f The QualityField.
   */
  clear(f: QualityField): void {
    this.set(f, undefined);
  }

  /**
   * Internal method to apply the determined value to the appropriate service (scene or preview).
   * @param f The QualityField.
   * @param value The value to set.
   */
  private set(f: QualityField, value: number | boolean | undefined): void {
    if (this.mode === 'scene') {
      if (value === undefined) return;
      this.quality.setScene(f.scene!.key, value);
      this.refreshScene();
    } else if (this.mode === 'profile') {
      this.profiles.change({ ...this.overrides, [f.preview!.key]: value });
    } else {
      this.quality.setPreview(f.preview!.key, value as never);
    }
  }

  /**
   * Converts the raw value into a string representation for toggle UI ('on', 'off', or '').
   * @param f The QualityField.
   * @returns The state string.
   */
  toggleState(f: QualityField): '' | 'on' | 'off' {
    const v = this.raw(f);
    return v === true ? 'on' : v === false ? 'off' : '';
  }

  // ---- Presets ----

  /**
   * Retrieves the currently matching preset quality based on the current mode.
   * @returns The matching RenderQuality object or null.
   */
  get matching(): RenderQuality | null {
    if (this.mode !== 'scene') return PreviewQuality.matching(this.overrides);
    return this.sceneValues ? SceneQualityEditor.matching(this.sceneValues) : null;
  }

  /**
   * Applies a specific RenderQuality preset to the current mode.
   * @param q The RenderQuality preset to apply.
   */
  applyPreset(q: RenderQuality): void {
    this.reference[this.mode] = q;
    if (this.mode === 'preview') this.quality.applyPreviewPreset(q);
    else if (this.mode === 'profile') this.profiles.applyPreset(q);
    else { this.quality.applyScenePreset(q); this.refreshScene(); }
  }

  /**
   * Applies the quality suggested by the engine's analysis.
   */
  auto(): void {
    this.applyPreset(this.quality.suggestedQuality());
  }

  /**
   * Gets the label corresponding to the engine's suggested quality.
   * @returns The label string, or an empty string if not found.
   */
  get suggestedLabel(): string {
    return QUALITIES.find((q) => q.id === this.quality.suggestedQuality())?.label ?? '';
  }

  /**
   * Checks if any preview overrides have been applied.
   * @returns True if preview overrides exist.
   */
  get previewActive(): boolean {
    return Object.keys(this.quality.preview).length > 0;
  }

  /**
   * Copies all current preview overrides into the actual scene settings.
   */
  copyToScene(): void {
    this.quality.copyPreviewToScene();
    this.reference.preview = null;
    this.refreshScene();
  }

  /**
   * Resets the quality settings to their default state, either for preview or scene mode.
   */
  reset(): void {
    if (this.mode === 'preview') { this.quality.resetPreview(); this.reference.preview = null; }
    else { this.quality.resetScene(); this.refreshScene(); }
  }

  /**
   * Refreshes the internal state by reading the latest scene values and recalculating
   * the matching presets for both scene and preview modes.
   */
  private refreshScene(): void {
    this.sceneValues = this.quality.readScene();
    // While the values match a preset, it is the one to compare with, also after they leave it.
    const m = this.sceneValues && SceneQualityEditor.matching(this.sceneValues);
    if (m !== null && m !== undefined) this.reference.scene = m;
    const p = PreviewQuality.matching(this.quality.preview);
    if (p !== null) this.reference.preview = p;
  }

  // ---- Stats ----

  /**
   * Retrieves the latest frame statistics reported by the frame stats service.
   * @returns The latest FrameStats object.
   */
  get stats() {
    return this.frames.latest();
  }

  /**
   * Gets the GPU time as a formatted string. Returns '—' if data is unavailable.
   * @returns The GPU time in milliseconds, or 'n/a' if measurement is unavailable.
   */
  get gpu(): string {
    const s = this.stats;
    if (!s) return '—';
    return s.gpuTimeMs === null ? 'n/a' : s.gpuTimeMs.toFixed(2);
  }

  /**
   * Draws the frame time graph onto the canvas element.
   * This function runs outside of Angular's change detection cycle.
   */
  private drawGraph(): void {
    const canvas = this.graph?.nativeElement;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const seconds = 10;
    const points = this.frames.recent(seconds);
    // The scale fits the slowest frames (50 ms at least, so 60 and 30 FPS show; 250 at most).
    let slowest = 0;
    for (const [, ms] of points) slowest = Math.max(slowest, ms);
    const top = Math.min(Math.max(50, Math.ceil(slowest * 1.15 / 25) * 25), 250);
    const y = (ms: number) => h - Math.min(ms, top) / top * (h - 2) - 1;
    const style = getComputedStyle(canvas);
    ctx.strokeStyle = style.getPropertyValue('--grid').trim() || 'rgba(128,128,128,0.35)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    for (const ms of [1000 / 60, 1000 / 30]) {
      ctx.beginPath(); ctx.moveTo(0, Math.round(y(ms)) + 0.5); ctx.lineTo(w, Math.round(y(ms)) + 0.5); ctx.stroke();
    }
    ctx.setLineDash([]);
    if (points.length < 2) return;
    ctx.strokeStyle = style.getPropertyValue('--line').trim() || '#4fa3ff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    points.forEach(([age, ms], i) => {
      const x = w - (age / seconds) * w;
      if (i === 0) ctx.moveTo(x, y(ms)); else ctx.lineTo(x, y(ms));
    });
    ctx.stroke();
  }

  /** What the fields show: the preview's overrides or the selected profile's. */
  private get overrides(): QualityOverrides {
    return this.mode === 'profile' ? (this.profiles.selected()?.overrides ?? {}) : this.quality.preview;
  }

  /** Whether there is something to set: a profile in the Profiles tab. */
  get editable(): boolean {
    return this.mode !== 'profile' || !!this.profiles.selected();
  }
}
