// The Engine Quality window's model, with no Angular in it: the preview
// presets (overrides on top of the scene), and reading and writing a scene's
// own quality (its render pipeline settings and its terrains' behaviours).
import {
  QUALITY_PRESETS,
  QualityOverrides,
  RenderQuality,
  Scene,
  TerrainBehaviour,
  TerrainGrassBehaviour,
  TerrainVegetationBehaviour,
} from 'omega-game-engine';
import { scoped } from '../../i18n/i18n';

const tr = scoped('editor.quality.quality_model');

export const QUALITIES: { id: RenderQuality; label: string }[] = [
  { id: RenderQuality.Low, label: 'Low' },
  { id: RenderQuality.Medium, get label() { return tr('quality.preset_medium'); } },
  { id: RenderQuality.High, get label() { return tr('quality.preset_high'); } },
  { id: RenderQuality.Ultra, get label() { return tr('quality.preset_ultra'); } },
];

/** Overrides keys that multiply a scene number (the rest replace a choice or set metres). */
export const MULTIPLIER_KEYS = ['renderScale', 'shadowDistance', 'terrainLodBias', 'grassRadius', 'grassDensity', 'treeDensity'] as const;
export type MultiplierKey = (typeof MULTIPLIER_KEYS)[number];

/** A scene's quality: its pipeline settings and its terrains' (undefined: no such behaviour; 'mixed': they differ). */
export interface SceneQuality {
  renderScale: number;
  dynamicResolution: boolean;
  targetFrameRate: number;
  shadowsEnabled: boolean;
  shadowDistance: number;
  shadowMapSize: number;
  shadowFilter: number;
  maxSpotShadows: number;
  maxPointShadows: number;
  terrainDetailDistance: number;
  lodBias?: number | 'mixed';
  triplanar?: boolean | 'mixed';
  grassRadius?: number | 'mixed';
  grassDensity?: number | 'mixed';
  treeDensity?: number | 'mixed';
  treeShadows?: boolean | 'mixed';
}
export type SceneQualityKey = keyof SceneQuality;
export type SceneValue = number | boolean | 'mixed' | undefined;

const round = (v: number) => Math.round(v * 1000) / 1000;

/**
 * A preset as preview overrides: choices and metres as the preset has them,
 * numbers as a share of High's (1 is left out: "as the scene"). Tree density
 * is never in a preset.
 */
export function previewPreset(q: RenderQuality): QualityOverrides {
  const p = QUALITY_PRESETS[q], h = QUALITY_PRESETS[RenderQuality.High];
  const ratio = (a: number, b: number) => (Math.abs(a / b - 1) < 1e-6 ? undefined : round(a / b));
  return clean({
    renderScale: ratio(p.pipeline.renderScale, h.pipeline.renderScale),
    dynamicResolution: p.pipeline.dynamicResolution,
    shadows: p.pipeline.shadowsEnabled,
    shadowDistance: ratio(p.pipeline.shadowDistance, h.pipeline.shadowDistance),
    shadowMapSize: p.pipeline.shadowMapSize,
    shadowFilter: p.pipeline.shadowFilter,
    maxSpotShadows: p.pipeline.maxSpotShadows,
    maxPointShadows: p.pipeline.maxPointShadows,
    terrainDetailDistance: p.pipeline.terrainDetailDistance,
    terrainLodBias: ratio(p.terrain.lodBias, h.terrain.lodBias),
    triplanar: p.terrain.triplanar,
    grassRadius: ratio(p.terrain.grassRadius, h.terrain.grassRadius),
    grassDensity: ratio(p.terrain.grassDensity, h.terrain.grassDensity),
    treeShadows: p.terrain.treeShadows,
  });
}

/** The same overrides with the unset ones (undefined, null) left out. */
export function clean(o: QualityOverrides): QualityOverrides {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== null) out[k] = v;
  return out as QualityOverrides;
}

function same(a: unknown, b: unknown): boolean {
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < 1e-6;
  return a === b;
}

/** The preview preset these overrides are, or null. */
export function matchingPreview(o: QualityOverrides): RenderQuality | null {
  const mine = clean(o);
  for (const { id } of QUALITIES) {
    const p = previewPreset(id);
    const keys = new Set([...Object.keys(p), ...Object.keys(mine)]) as Set<keyof QualityOverrides>;
    if ([...keys].every((k) => same(mine[k], p[k]))) return id;
  }
  return null;
}

/** The value a scene preset gives `key` (undefined for keys presets leave alone). */
export function presetSceneValue(q: RenderQuality, key: SceneQualityKey): SceneValue {
  const p = QUALITY_PRESETS[q];
  switch (key) {
    case 'lodBias': return p.terrain.lodBias;
    case 'triplanar': return p.terrain.triplanar;
    case 'grassRadius': return p.terrain.grassRadius;
    case 'grassDensity': return p.terrain.grassDensity;
    case 'treeShadows': return p.terrain.treeShadows;
    case 'treeDensity': case 'targetFrameRate': return undefined;
    default: return (p.pipeline as unknown as Record<string, number | boolean>)[key];
  }
}

/** The scene preset these values are (terrain values a scene has none of are ignored), or null. */
export function matchingScene(s: SceneQuality): RenderQuality | null {
  for (const { id } of QUALITIES) {
    const ok = (Object.keys(s) as SceneQualityKey[]).every((k) => {
      const want = presetSceneValue(id, k);
      return want === undefined || s[k] === undefined || same(s[k], want);
    });
    if (ok) return id;
  }
  return null;
}

interface TerrainParts {
  terrains: TerrainBehaviour[];
  grass: TerrainGrassBehaviour[];
  trees: TerrainVegetationBehaviour[];
}

/** The scene's terrains, grass and trees behaviours. */
export function terrainParts(scene: Scene): TerrainParts {
  const parts: TerrainParts = { terrains: [], grass: [], trees: [] };
  for (const e of scene.objects ?? []) {
    for (const b of e.behaviours) {
      if (b instanceof TerrainBehaviour) parts.terrains.push(b);
      else if (b instanceof TerrainGrassBehaviour) parts.grass.push(b);
      else if (b instanceof TerrainVegetationBehaviour) parts.trees.push(b);
    }
  }
  return parts;
}

/** One value for all, 'mixed' when they differ, undefined when there are none. */
function common<T extends number | boolean>(list: T[]): T | 'mixed' | undefined {
  if (!list.length) return undefined;
  return list.every((v) => same(v, list[0])) ? list[0] : 'mixed';
}

export function readSceneQuality(scene: Scene): SceneQuality {
  const s = scene.renderPipeline.settings;
  const { terrains, grass, trees } = terrainParts(scene);
  return {
    ...s.pipelineQuality(),
    targetFrameRate: s.targetFrameRate.value,
    lodBias: common(terrains.map((t) => t.lodBias)),
    triplanar: common(terrains.map((t) => t.material.triplanar)),
    grassRadius: common(grass.map((g) => g.radius)),
    grassDensity: common(grass.map((g) => g.density)),
    treeDensity: common(trees.map((t) => t.density)),
    treeShadows: common(trees.map((t) => t.castShadows)),
  };
}

/** Sets one value on the scene: the pipeline's, or every terrain's (grass's, trees'). */
export function writeSceneQuality(scene: Scene, key: SceneQualityKey, value: number | boolean): void {
  const s = scene.renderPipeline.settings;
  const { terrains, grass, trees } = terrainParts(scene);
  const n = Number(value), b = !!value;
  switch (key) {
    case 'renderScale': s.renderScale.value = n; break;
    case 'dynamicResolution': s.dynamicResolution = b; break;
    case 'targetFrameRate': s.targetFrameRate.value = n; break;
    case 'shadowsEnabled': s.shadowsEnabled = b; break;
    case 'shadowDistance': s.shadowDistance.value = n; break;
    case 'shadowMapSize': s.shadowMapSize = n; break;
    case 'shadowFilter': s.shadowFilter = n; break;
    case 'maxSpotShadows': s.maxSpotShadows.value = n; break;
    case 'maxPointShadows': s.maxPointShadows.value = n; break;
    case 'terrainDetailDistance': s.terrainDetailDistance.value = n; break;
    case 'lodBias': for (const t of terrains) { t.lodBias = n; t.applyLod(); } break;
    case 'triplanar': for (const t of terrains) t.material.triplanar = b; break;
    case 'grassRadius': for (const g of grass) g.radius = n; break;
    case 'grassDensity': for (const g of grass) g.density = n; break;
    case 'treeDensity': for (const t of trees) t.density = Math.min(Math.max(n, 0), 1); break;
    case 'treeShadows': for (const t of trees) t.castShadows = b; break;
  }
}

/** Sets a preset on the scene (pipeline and every terrain). */
export function applyScenePreset(scene: Scene, q: RenderQuality): void {
  scene.applyQuality(q);
}

/**
 * Takes preview overrides into the scene: multipliers multiply the scene's
 * numbers, choices and metres replace its values.
 */
export function copyPreviewToScene(scene: Scene, o: QualityOverrides): void {
  const s = scene.renderPipeline.settings;
  const { terrains, grass, trees } = terrainParts(scene);
  const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
  if (o.renderScale !== undefined) s.renderScale.value = clamp(round(s.renderScale.value * o.renderScale), 0.25, 2);
  if (o.dynamicResolution !== undefined) s.dynamicResolution = o.dynamicResolution;
  if (o.shadows !== undefined) s.shadowsEnabled = o.shadows;
  if (o.shadowDistance !== undefined) s.shadowDistance.value = clamp(Math.round(s.shadowDistance.value * o.shadowDistance), 5, 500);
  if (o.shadowMapSize !== undefined) s.shadowMapSize = o.shadowMapSize;
  if (o.shadowFilter !== undefined) s.shadowFilter = o.shadowFilter;
  if (o.maxSpotShadows !== undefined) s.maxSpotShadows.value = o.maxSpotShadows;
  if (o.maxPointShadows !== undefined) s.maxPointShadows.value = o.maxPointShadows;
  if (o.terrainDetailDistance !== undefined) s.terrainDetailDistance.value = o.terrainDetailDistance;
  for (const t of terrains) {
    if (o.terrainLodBias !== undefined) { t.lodBias = round(t.lodBias * o.terrainLodBias); t.applyLod(); }
    if (o.triplanar !== undefined) t.material.triplanar = o.triplanar;
  }
  for (const g of grass) {
    if (o.grassRadius !== undefined) g.radius = Math.round(g.radius * o.grassRadius);
    if (o.grassDensity !== undefined) g.density = round(g.density * o.grassDensity);
  }
  for (const t of trees) {
    if (o.treeDensity !== undefined) t.density = clamp(round(t.density * o.treeDensity), 0, 1);
    if (o.treeShadows !== undefined) t.castShadows = o.treeShadows;
  }
}

/** What Reset brings back in scene mode: the scene's values as they were when it was opened. */
export interface SceneQualitySnapshot {
  pipeline: Record<string, unknown>;
  terrains: [TerrainBehaviour, number, boolean][];
  grass: [TerrainGrassBehaviour, number, number][];
  trees: [TerrainVegetationBehaviour, number, boolean][];
}

export function snapshotSceneQuality(scene: Scene): SceneQualitySnapshot {
  const { terrains, grass, trees } = terrainParts(scene);
  return {
    pipeline: { ...scene.renderPipeline.settings.pipelineQuality(), targetFrameRate: scene.renderPipeline.settings.targetFrameRate.value },
    terrains: terrains.map((t) => [t, t.lodBias, t.material.triplanar]),
    grass: grass.map((g) => [g, g.radius, g.density]),
    trees: trees.map((t) => [t, t.density, t.castShadows]),
  };
}

/** Adds to a snapshot the terrains (grass, trees) made since, as they are now: before a change touches them. */
export function extendSnapshot(snap: SceneQualitySnapshot, scene: Scene): void {
  const now = snapshotSceneQuality(scene);
  const add = <T extends [object, ...unknown[]]>(into: T[], from: T[]) => {
    const known = new Set(into.map((e) => e[0]));
    for (const e of from) if (!known.has(e[0])) into.push(e);
  };
  add(snap.terrains, now.terrains);
  add(snap.grass, now.grass);
  add(snap.trees, now.trees);
}

export function restoreSceneQuality(scene: Scene, snap: SceneQualitySnapshot): void {
  for (const [k, v] of Object.entries(snap.pipeline)) writeSceneQuality(scene, k as SceneQualityKey, v as number | boolean);
  for (const [t, lod, tri] of snap.terrains) { t.lodBias = lod; t.material.triplanar = tri; t.applyLod(); }
  for (const [g, radius, density] of snap.grass) { g.radius = radius; g.density = density; }
  for (const [t, density, shadows] of snap.trees) { t.density = density; t.castShadows = shadows; }
}

/**
 * Settings saved before the preview existed (`viewportQuality`) as preview
 * overrides: the defaults (100%, the scene's dynamic resolution, 150 m) are
 * left out, as "as the scene".
 */
export function migrateViewportQuality(old: { renderScale?: number; dynamicResolution?: boolean; terrainDetailDistance?: number } | undefined): QualityOverrides {
  if (!old) return {};
  return clean({
    renderScale: old.renderScale !== undefined && old.renderScale !== 1 ? old.renderScale : undefined,
    dynamicResolution: old.dynamicResolution ? true : undefined,
    terrainDetailDistance: old.terrainDetailDistance !== undefined && old.terrainDetailDistance !== 150 ? old.terrainDetailDistance : undefined,
  });
}
