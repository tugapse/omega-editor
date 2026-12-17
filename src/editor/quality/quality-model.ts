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
import { QualityValue } from './quality-value';

const tr = scoped('editor.quality.quality_model');

/**
 * @type {Array<{id: RenderQuality; label: string}>}
 * @description Defines the available quality presets for rendering.
 */
export const QUALITIES: { id: RenderQuality; label: string }[] = [
  { id: RenderQuality.Low, label: 'Low' },
  { id: RenderQuality.Medium, get label() { return tr('quality.preset_medium'); } },
  { id: RenderQuality.High, get label() { return tr('quality.preset_high'); } },
  { id: RenderQuality.Ultra, get label() { return tr('quality.preset_ultra'); } },
];

/**
 * @type {Array<string>}
 * @description Keys that represent multipliers applied to a scene's numerical settings.
 */
export const MULTIPLIER_KEYS = ['renderScale', 'shadowDistance', 'terrainLodBias', 'grassRadius', 'grassDensity', 'treeDensity'] as const;
/**
 * @typedef {typeof MULTIPLIER_KEYS[number]} MultiplierKey
 * @description A type alias for keys that can be used as multipliers.
 */
export type MultiplierKey = (typeof MULTIPLIER_KEYS)[number];

/**
 * @interface SceneQuality
 * @description Defines the set of quality parameters that can be set on a scene, covering both
 * render pipeline settings and terrain-specific behaviours.
 */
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
/**
 * @type {keyof SceneQuality}
 * @description Type alias for keys within the SceneQuality interface.
 */
export type SceneQualityKey = keyof SceneQuality;
/**
 * @typedef {number | boolean | 'mixed' | undefined} SceneValue
 * @description The possible types for values within SceneQuality.
 */
export type SceneValue = number | boolean | 'mixed' | undefined;

/** The editor's preview overrides: presets, matching and clean up. */
export class PreviewQuality {
  /**
   * Creates a set of preview overrides based on a specific RenderQuality preset.
   * @param q The RenderQuality preset to base the overrides on.
   * @returns {QualityOverrides} The calculated overrides.
   */
  static preset(q: RenderQuality): QualityOverrides {
    const p = QUALITY_PRESETS[q], h = QUALITY_PRESETS[RenderQuality.High];
    const ratio = (a: number, b: number) => (Math.abs(a / b - 1) < 1e-6 ? undefined : QualityValue.round(a / b));
    return PreviewQuality.clean({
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

  /**
   * Cleans up an overrides object by removing any keys whose values are undefined or null.
   * @param o The QualityOverrides object to clean.
   * @returns {QualityOverrides} A new object containing only defined and non-null values.
   */
  static clean(o: QualityOverrides): QualityOverrides {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== null) out[k] = v;
    return out as QualityOverrides;
  }

  /**
   * Determines which RenderQuality preset matches the given set of overrides.
   * @param o The QualityOverrides object to check against presets.
   * @returns {RenderQuality | null} The matching RenderQuality ID, or null if no match is found.
   */
  static matching(o: QualityOverrides): RenderQuality | null {
    const mine = PreviewQuality.clean(o);
    for (const { id } of QUALITIES) {
      const p = PreviewQuality.preset(id);
      const keys = new Set([...Object.keys(p), ...Object.keys(mine)]) as Set<keyof QualityOverrides>;
      if ([...keys].every((k) => QualityValue.same(mine[k], p[k]))) return id;
    }
    return null;
  }

  /**
   * Migrates quality settings from an older viewport quality structure to the new QualityOverrides format.
   * Defaults (100%, scene's dynamic resolution, 150m) are omitted from the overrides.
   * @param old The old viewport quality object, which may be undefined.
   * @returns {QualityOverrides} The migrated overrides object.
   */
  static migrate(old: { renderScale?: number; dynamicResolution?: boolean; terrainDetailDistance?: number } | undefined): QualityOverrides {
    if (!old) return {};
    return PreviewQuality.clean({
      renderScale: old.renderScale !== undefined && old.renderScale !== 1 ? old.renderScale : undefined,
      dynamicResolution: old.dynamicResolution ? true : undefined,
      terrainDetailDistance: old.terrainDetailDistance !== undefined && old.terrainDetailDistance !== 150 ? old.terrainDetailDistance : undefined,
    });
  }
}

/** Reads and changes a scene's own quality settings. */
export class SceneQualityEditor {
  /**
   * Retrieves the value for a specific SceneQualityKey from a given RenderQuality preset.
   * @param q The RenderQuality preset.
   * @param key The SceneQualityKey whose value is desired.
   * @returns {SceneValue} The corresponding value from the preset, or undefined if not applicable/set in the preset.
   */
  static presetValue(q: RenderQuality, key: SceneQualityKey): SceneValue {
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

  /**
   * Determines which RenderQuality preset matches the current state of a SceneQuality object.
   * @param s The SceneQuality object representing the scene's current state.
   * @returns {RenderQuality | null} The matching RenderQuality ID, or null if no match is found.
   */
  static matching(s: SceneQuality): RenderQuality | null {
    for (const { id } of QUALITIES) {
      const ok = (Object.keys(s) as SceneQualityKey[]).every((k) => {
        const want = SceneQualityEditor.presetValue(id, k);
        return want === undefined || s[k] === undefined || QualityValue.same(s[k], want);
      });
      if (ok) return id;
    }
    return null;
  }

  /**
   * Extracts all terrain, grass, and tree behaviour components from a given scene.
   * @param scene The scene object.
   * @returns {TerrainParts} An object containing arrays of terrain, grass, and tree behaviours.
   */
  static terrainParts(scene: Scene): TerrainParts {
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

  /**
   * Reads the current quality settings from a scene, aggregating pipeline settings and terrain behaviours.
   * @param scene The scene object to read quality from.
   * @returns {SceneQuality} An object containing the aggregated quality settings.
   */
  static read(scene: Scene): SceneQuality {
    const s = scene.renderPipeline.settings;
    const { terrains, grass, trees } = SceneQualityEditor.terrainParts(scene);
    return {
      ...s.pipelineQuality(),
      targetFrameRate: s.targetFrameRate.value,
      lodBias: SceneQualityEditor.common(terrains.map((t) => t.lodBias)),
      triplanar: SceneQualityEditor.common(terrains.map((t) => t.material.triplanar)),
      grassRadius: SceneQualityEditor.common(grass.map((g) => g.radius)),
      grassDensity: SceneQualityEditor.common(grass.map((g) => g.density)),
      treeDensity: SceneQualityEditor.common(trees.map((t) => t.density)),
      treeShadows: SceneQualityEditor.common(trees.map((t) => t.castShadows)),
    };
  }

  /**
   * Writes a specific quality value to the scene, applying it either to the pipeline settings or to all relevant terrain components.
   * @param scene The scene object to modify.
   * @param key The SceneQualityKey specifying which value to set.
   * @param value The new value (number or boolean).
   * @void
   */
  static write(scene: Scene, key: SceneQualityKey, value: number | boolean): void {
    const s = scene.renderPipeline.settings;
    const { terrains, grass, trees } = SceneQualityEditor.terrainParts(scene);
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

  /**
   * Applies a specific RenderQuality preset directly to the scene.
   * @param scene The scene object to modify.
   * @param q The RenderQuality preset to apply.
   * @void
   */
  static applyPreset(scene: Scene, q: RenderQuality): void {
    scene.applyQuality(q);
  }

  /**
   * Applies preview overrides to the scene's current settings. Multipliers scale existing values,
   * while direct values replace them.
   * @param scene The scene object to modify.
   * @param o The QualityOverrides object containing the overrides.
   * @void
   */
  static copyPreview(scene: Scene, o: QualityOverrides): void {
    const s = scene.renderPipeline.settings;
    const { terrains, grass, trees } = SceneQualityEditor.terrainParts(scene);
    const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
    if (o.renderScale !== undefined) s.renderScale.value = clamp(QualityValue.round(s.renderScale.value * o.renderScale), 0.25, 2);
    if (o.dynamicResolution !== undefined) s.dynamicResolution = o.dynamicResolution;
    if (o.shadows !== undefined) s.shadowsEnabled = o.shadows;
    if (o.shadowDistance !== undefined) s.shadowDistance.value = clamp(Math.round(s.shadowDistance.value * o.shadowDistance), 5, 500);
    if (o.shadowMapSize !== undefined) s.shadowMapSize = o.shadowMapSize;
    if (o.shadowFilter !== undefined) s.shadowFilter = o.shadowFilter;
    if (o.maxSpotShadows !== undefined) s.maxSpotShadows.value = o.maxSpotShadows;
    if (o.maxPointShadows !== undefined) s.maxPointShadows.value = o.maxPointShadows;
    if (o.terrainDetailDistance !== undefined) s.terrainDetailDistance.value = o.terrainDetailDistance;
    for (const t of terrains) {
      if (o.terrainLodBias !== undefined) { t.lodBias = QualityValue.round(t.lodBias * o.terrainLodBias); t.applyLod(); }
      if (o.triplanar !== undefined) t.material.triplanar = o.triplanar;
    }
    for (const g of grass) {
      if (o.grassRadius !== undefined) g.radius = Math.round(g.radius * o.grassRadius);
      if (o.grassDensity !== undefined) g.density = QualityValue.round(g.density * o.grassDensity);
    }
    for (const t of trees) {
      if (o.treeDensity !== undefined) t.density = clamp(QualityValue.round(t.density * o.treeDensity), 0, 1);
      if (o.treeShadows !== undefined) t.castShadows = o.treeShadows;
    }
  }

  /**
   * Calculates a common value from a list of values, handling mixed states.
   * @template T
   * @param list An array of values of type T.
   * @returns {T | 'mixed' | undefined} The common value, 'mixed' if values differ, or undefined if the list is empty.
   */
  private static common<T extends number | boolean>(list: T[]): T | 'mixed' | undefined {
    if (!list.length) return undefined;
    return list.every((v) => QualityValue.same(v, list[0])) ? list[0] : 'mixed';
  }
}

/**
 * @interface TerrainParts
 * @description Aggregates the various behaviour components associated with terrains in a scene.
 */
interface TerrainParts {
  terrains: TerrainBehaviour[];
  grass: TerrainGrassBehaviour[];
  trees: TerrainVegetationBehaviour[];
}

/** A scene's quality settings at one moment, to put them back later. */
export class SceneQualitySnapshot {
  private readonly pipeline: Record<string, unknown>;
  private readonly terrains: [TerrainBehaviour, number, boolean][];
  private readonly grass: [TerrainGrassBehaviour, number, number][];
  private readonly trees: [TerrainVegetationBehaviour, number, boolean][];

  /** @param scene The scene to remember. */
  constructor(private readonly scene: Scene) {
    const { terrains, grass, trees } = SceneQualityEditor.terrainParts(scene);
    const { settings } = scene.renderPipeline;
    this.pipeline = { ...settings.pipelineQuality(), targetFrameRate: settings.targetFrameRate.value };
    this.terrains = terrains.map((t) => [t, t.lodBias, t.material.triplanar]);
    this.grass = grass.map((g) => [g, g.radius, g.density]);
    this.trees = trees.map((t) => [t, t.density, t.castShadows]);
  }

  /** Adds the terrains, grass and trees that came into the scene since. */
  extend(): void {
    const now = new SceneQualitySnapshot(this.scene);
    const add = <T extends [object, ...unknown[]]>(into: T[], from: T[]) => {
      const known = new Set(into.map((e) => e[0]));
      for (const e of from) if (!known.has(e[0])) into.push(e);
    };
    add(this.terrains, now.terrains);
    add(this.grass, now.grass);
    add(this.trees, now.trees);
  }

  /** Puts the scene back as it was. */
  restore(): void {
    for (const [k, v] of Object.entries(this.pipeline)) SceneQualityEditor.write(this.scene, k as SceneQualityKey, v as number | boolean);
    for (const [t, lod, tri] of this.terrains) { t.lodBias = lod; t.material.triplanar = tri; t.applyLod(); }
    for (const [g, radius, density] of this.grass) { g.radius = radius; g.density = density; }
    for (const [t, density, shadows] of this.trees) { t.density = density; t.castShadows = shadows; }
  }
}

