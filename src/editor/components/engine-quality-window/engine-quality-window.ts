import {
  AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, inject, NgZone, OnDestroy, ViewChild,
} from '@angular/core';
import { QualityOverrides, RenderQuality, ShadowFilter, ShadowMapSize } from 'omega-game-engine';
import { FrameStatsService } from '@editor/services/frame-stats.service';
import { EngineQualityService } from '@editor/services/engine-quality.service';
import { WindowService } from '@editor/services/window.service';
import {
  matchingPreview, matchingScene, previewPreset, presetSceneValue, QUALITIES, SceneQuality, SceneQualityKey,
} from '@editor/quality/quality-model';

export type QualityMode = 'preview' | 'scene';

interface Option { value: number; label: string }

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
  scene: { key: SceneQualityKey; min?: number; max?: number; step?: number; unit?: string; /** Shown × this (100 for %). */ factor?: number };
  preview?: { key: keyof QualityOverrides; min?: number; max?: number; step?: number; unit?: string; factor?: number };
}

interface QualityGroup { id: string; label: string; fields: QualityField[] }

const MAP_SIZES: Option[] = [
  { value: ShadowMapSize.Small, label: '1024²' },
  { value: ShadowMapSize.Medium, label: '2048²' },
  { value: ShadowMapSize.Large, label: '4096²' },
];
const FILTERS: Option[] = [
  { value: ShadowFilter.Hard, label: 'Hard (1 tap)' },
  { value: ShadowFilter.Soft, label: 'Soft (4 taps)' },
  { value: ShadowFilter.Softer, label: 'Softer (16 taps)' },
];

export const QUALITY_GROUPS: QualityGroup[] = [
  {
    id: 'resolution', label: 'Resolution', fields: [
      {
        label: 'Resolution', cost: 'GPU', kind: 'range',
        hint: 'The scene is drawn at this share of the canvas, then stretched. 75% draws about half the pixels.',
        scene: { key: 'renderScale', min: 25, max: 200, step: 5, unit: '%', factor: 100 },
        preview: { key: 'renderScale', min: 25, max: 100, step: 5, unit: '% of scene', factor: 100 },
      },
      {
        label: 'Dynamic resolution', cost: 'GPU', kind: 'toggle',
        hint: 'Lowers the resolution, down to half, while frames are slower than the target, and raises it back when they recover.',
        scene: { key: 'dynamicResolution' }, preview: { key: 'dynamicResolution' },
      },
      {
        label: 'Target FPS', cost: '—', kind: 'range',
        hint: 'The frame rate dynamic resolution aims for.',
        scene: { key: 'targetFrameRate', min: 15, max: 120, step: 1, unit: 'FPS' },
      },
    ],
  },
  {
    id: 'shadows', label: 'Shadows', fields: [
      {
        label: 'Shadows', cost: 'GPU', kind: 'toggle',
        hint: 'Every light\'s shadows. Off saves drawing the scene once more per shadow view.',
        scene: { key: 'shadowsEnabled' }, preview: { key: 'shadows' },
      },
      {
        label: 'Distance', cost: 'GPU', kind: 'range',
        hint: 'How far from the camera the sun\'s shadow reaches. Shorter is sharper and draws fewer casters.',
        scene: { key: 'shadowDistance', min: 5, max: 500, step: 5, unit: 'm' },
        preview: { key: 'shadowDistance', min: 10, max: 200, step: 5, unit: '% of scene', factor: 100 },
      },
      {
        label: 'Shadow map', cost: 'GPU, memory', kind: 'select', options: MAP_SIZES,
        hint: 'Size of the shadow atlas: sharper shadows, more memory (4096² is 64 MB).',
        scene: { key: 'shadowMapSize' }, preview: { key: 'shadowMapSize' },
      },
      {
        label: 'Filter', cost: 'GPU', kind: 'select', options: FILTERS,
        hint: 'Taps per pixel softening the shadows\' edges.',
        scene: { key: 'shadowFilter' }, preview: { key: 'shadowFilter' },
      },
      {
        label: 'Spot shadows', cost: 'GPU', kind: 'range',
        hint: 'Spot lights with a shadow each frame, nearest first. Each draws the scene once more.',
        scene: { key: 'maxSpotShadows', min: 0, max: 4, step: 1 }, preview: { key: 'maxSpotShadows', min: 0, max: 4, step: 1 },
      },
      {
        label: 'Point shadows', cost: 'GPU', kind: 'range',
        hint: 'Point lights with a shadow each frame. Each draws the scene six more times.',
        scene: { key: 'maxPointShadows', min: 0, max: 2, step: 1 }, preview: { key: 'maxPointShadows', min: 0, max: 2, step: 1 },
      },
    ],
  },
  {
    id: 'terrain', label: 'Terrain', fields: [
      {
        label: 'Detail distance', cost: 'GPU', kind: 'range',
        hint: 'Up to here terrains are drawn in full; further away without normal maps, triplanar sides and fine noise, which hardly show and cost the most.',
        scene: { key: 'terrainDetailDistance', min: 20, max: 1000, step: 10, unit: 'm' },
        preview: { key: 'terrainDetailDistance', min: 20, max: 1000, step: 10, unit: 'm' },
      },
      {
        label: 'Level of detail', cost: 'GPU, CPU', kind: 'range',
        hint: 'Stretches the distances at which terrain meshes get coarser. Higher keeps fine meshes further out.',
        scene: { key: 'lodBias', min: 0.25, max: 3, step: 0.05, unit: '×' },
        preview: { key: 'terrainLodBias', min: 25, max: 200, step: 5, unit: '% of scene', factor: 100 },
      },
      {
        label: 'Triplanar', cost: 'GPU', kind: 'toggle',
        hint: 'Textures steep slopes from the side so they do not stretch. Three texture reads instead of one.',
        scene: { key: 'triplanar' }, preview: { key: 'triplanar' },
      },
    ],
  },
  {
    id: 'vegetation', label: 'Vegetation', fields: [
      {
        label: 'Grass distance', cost: 'GPU, CPU', kind: 'range',
        hint: 'Metres from the camera with grass; it thins out towards the edge.',
        scene: { key: 'grassRadius', min: 10, max: 200, step: 5, unit: 'm' },
        preview: { key: 'grassRadius', min: 10, max: 200, step: 5, unit: '% of scene', factor: 100 },
      },
      {
        label: 'Grass density', cost: 'GPU, memory', kind: 'range',
        hint: 'Tufts a square metre where grass covers the ground fully.',
        scene: { key: 'grassDensity', min: 0, max: 8, step: 0.1, unit: '/m²' },
        preview: { key: 'grassDensity', min: 10, max: 200, step: 5, unit: '% of scene', factor: 100 },
      },
      {
        label: 'Tree density', cost: 'GPU, CPU', kind: 'range',
        hint: 'How wooded the terrain is (0 none, 1 the most). Part of the world\'s design: presets leave it alone.',
        scene: { key: 'treeDensity', min: 0, max: 1, step: 0.05 },
        preview: { key: 'treeDensity', min: 10, max: 200, step: 5, unit: '% of scene', factor: 100 },
      },
      {
        label: 'Tree shadows', cost: 'GPU', kind: 'toggle',
        hint: 'Trees cast shadows. Off saves drawing every tree into the shadow map.',
        scene: { key: 'treeShadows' }, preview: { key: 'treeShadows' },
      },
    ],
  },
];

/** Opens the Engine Quality window, or brings it to the front. */
export function openEngineQualityWindow(windows: WindowService): void {
  windows.openOnce({ component: EngineQualityWindow, title: 'Engine Quality', iconName: 'fa-gauge-high', footer: '' });
}

/**
 * The engine's level of detail, set by eye: the stats strip and frame-time
 * graph on top, then presets and the settings in groups, in two modes: the
 * editor's preview (overrides, this browser only) and the scene's own.
 */
@Component({
  selector: 'editor-engine-quality-window',
  templateUrl: './engine-quality-window.html',
  styleUrl: './engine-quality-window.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EngineQualityWindow implements AfterViewInit, OnDestroy {
  readonly quality = inject(EngineQualityService);
  readonly frames = inject(FrameStatsService);
  private zone = inject(NgZone);
  private cdr = inject(ChangeDetectorRef);

  @ViewChild('graph') graph?: ElementRef<HTMLCanvasElement>;

  readonly groups = QUALITY_GROUPS;
  readonly qualities = QUALITIES;
  mode: QualityMode = 'preview';
  /** Groups folded shut. */
  folded = new Set<string>();
  /**
   * The preset values are compared with: the last one clicked, or the one the
   * values matched when the window opened. With none (preview), the dot marks
   * what is overridden.
   */
  private reference: Record<QualityMode, RenderQuality | null> = { preview: null, scene: RenderQuality.High };
  /** The scene's values, read again after every change and twice a second (other tools change them too). */
  sceneValues: SceneQuality | null = null;

  private timer = 0;
  private frame = 0;
  private lastGraph = 0;

  constructor() {
    this.refreshScene();
  }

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

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frame);
    clearInterval(this.timer);
  }

  setMode(mode: QualityMode): void {
    this.mode = mode;
    this.refreshScene();
  }

  toggleGroup(id: string): void {
    if (this.folded.has(id)) this.folded.delete(id); else this.folded.add(id);
  }

  fieldsFor(group: QualityGroup): QualityField[] {
    return this.mode === 'scene' ? group.fields : group.fields.filter((f) => f.preview);
  }

  // ---- Values ----

  /** The raw value a field shows: the scene's, or the override (undefined: as the scene). */
  raw(f: QualityField): number | boolean | 'mixed' | undefined {
    if (this.mode === 'scene') return this.sceneValues?.[f.scene.key];
    return this.quality.preview[f.preview!.key] as number | boolean | undefined;
  }

  /** The field's number as shown (× factor), or null when unset or mixed. */
  shown(f: QualityField): number | null {
    const v = this.raw(f), spec = this.spec(f);
    if (typeof v !== 'number') return null;
    return Math.round(v * (spec.factor ?? 1) * 1000) / 1000;
  }

  /** The slider sits at 100% (or the scene's own value) when the preview has nothing. */
  sliderValue(f: QualityField): number {
    const shown = this.shown(f);
    if (shown !== null) return shown;
    const spec = this.spec(f);
    if (this.mode === 'preview') {
      if (spec.factor) return 100;
      const own = this.sceneValues?.[f.scene.key];
      if (typeof own === 'number') return own;
    }
    return spec.min ?? 0;
  }

  spec(f: QualityField) {
    return this.mode === 'scene' ? f.scene : f.preview!;
  }

  /** The scene has no terrain (grass, trees) for this field. */
  missing(f: QualityField): boolean {
    return this.mode === 'scene' && this.raw(f) === undefined;
  }

  isMixed(f: QualityField): boolean {
    return this.raw(f) === 'mixed';
  }

  /** The value differs from the reference preset's. */
  differs(f: QualityField): boolean {
    const v = this.raw(f), q = this.matching ?? this.reference[this.mode];
    if (q === null) return v !== undefined;
    if (this.mode === 'scene') {
      const want = presetSceneValue(q, f.scene.key);
      if (want === undefined || v === undefined || v === 'mixed') return false;
      return typeof v === 'number' ? Math.abs(v - Number(want)) > 1e-6 : v !== want;
    }
    // Preview: unset ("as the scene") is a value too.
    const want = previewPreset(q)[f.preview!.key];
    if (v === undefined || want === undefined) return v !== want;
    return typeof v === 'number' ? Math.abs(v - Number(want)) > 1e-6 : v !== want;
  }

  setNumber(f: QualityField, e: Event): void {
    const input = e.target as HTMLInputElement;
    const shown = Number(input.value);
    if (input.value === '' || !Number.isFinite(shown)) return;
    const spec = this.spec(f);
    const clamped = Math.min(Math.max(shown, spec.min ?? -Infinity), spec.max ?? Infinity);
    this.set(f, clamped / (spec.factor ?? 1));
  }

  setToggle(f: QualityField, e: Event): void {
    const el = e.target as HTMLInputElement | HTMLSelectElement;
    if (el instanceof HTMLInputElement) { this.set(f, el.checked); return; }
    this.set(f, el.value === '' ? undefined : el.value === 'on');
  }

  setSelect(f: QualityField, e: Event): void {
    const v = (e.target as HTMLSelectElement).value;
    this.set(f, v === '' ? undefined : Number(v));
  }

  /** Back to "as the scene" (preview only). */
  clear(f: QualityField): void {
    this.set(f, undefined);
  }

  private set(f: QualityField, value: number | boolean | undefined): void {
    if (this.mode === 'scene') {
      if (value === undefined) return;
      this.quality.setScene(f.scene.key, value);
      this.refreshScene();
    } else {
      this.quality.setPreview(f.preview!.key, value as never);
    }
  }

  toggleState(f: QualityField): '' | 'on' | 'off' {
    const v = this.raw(f);
    return v === true ? 'on' : v === false ? 'off' : '';
  }

  // ---- Presets ----

  get matching(): RenderQuality | null {
    if (this.mode === 'preview') return matchingPreview(this.quality.preview);
    return this.sceneValues ? matchingScene(this.sceneValues) : null;
  }

  applyPreset(q: RenderQuality): void {
    this.reference[this.mode] = q;
    if (this.mode === 'preview') this.quality.applyPreviewPreset(q);
    else { this.quality.applyScenePreset(q); this.refreshScene(); }
  }

  auto(): void {
    this.applyPreset(this.quality.suggestedQuality());
  }

  get suggestedLabel(): string {
    return QUALITIES.find((q) => q.id === this.quality.suggestedQuality())?.label ?? '';
  }

  get previewActive(): boolean {
    return Object.keys(this.quality.preview).length > 0;
  }

  copyToScene(): void {
    this.quality.copyPreviewToScene();
    this.reference.preview = null;
    this.refreshScene();
  }

  reset(): void {
    if (this.mode === 'preview') { this.quality.resetPreview(); this.reference.preview = null; }
    else { this.quality.resetScene(); this.refreshScene(); }
  }

  private refreshScene(): void {
    this.sceneValues = this.quality.readScene();
    // While the values match a preset, it is the one to compare with, also after they leave it.
    const m = this.sceneValues && matchingScene(this.sceneValues);
    if (m !== null && m !== undefined) this.reference.scene = m;
    const p = matchingPreview(this.quality.preview);
    if (p !== null) this.reference.preview = p;
  }

  // ---- Stats ----

  get stats() {
    return this.frames.latest();
  }

  /** The GPU time as shown: "n/a" where the browser cannot measure it. */
  get gpu(): string {
    const s = this.stats;
    if (!s) return '—';
    return s.gpuTimeMs === null ? 'n/a' : s.gpuTimeMs.toFixed(2);
  }

  /** The last 10 s of frame times, drawn with 16.7 and 33.3 ms lines. */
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
}
