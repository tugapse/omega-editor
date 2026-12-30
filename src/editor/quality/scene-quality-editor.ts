import {
  QUALITY_PRESETS,
  QualityOverrides,
  RenderQuality,
  Scene,
  TerrainBehaviour,
  TerrainGrassBehaviour,
  TerrainVegetationBehaviour,
} from 'omega-game-engine';
import { QUALITIES, SceneQuality, SceneQualityKey, SceneValue } from './quality-model';
import { QualityValue } from './quality-value';

/**
 * @interface TerrainParts
 * @description Aggregates the various behaviour components associated with terrains in a scene.
 */
export interface TerrainParts {
  terrains: TerrainBehaviour[];
  grass: TerrainGrassBehaviour[];
  trees: TerrainVegetationBehaviour[];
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
      case 'parallax': return p.terrain.parallax;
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
      antiAliasing: s.antiAliasing,
      lodBias: SceneQualityEditor.common(terrains.map((t) => t.lodBias)),
      triplanar: SceneQualityEditor.common(terrains.map((t) => t.material.triplanar)),
      parallax: SceneQualityEditor.common(terrains.map((t) => t.material.parallax)),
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
      case 'reflections': s.reflections = n; break;
      case 'clouds': s.clouds = n; break;
      case 'postEffects': s.postEffects = n; break;
      case 'antiAliasing': s.antiAliasing = n; break;
      case 'terrainDetailDistance': s.terrainDetailDistance.value = n; break;
      case 'lodBias': for (const t of terrains) { t.lodBias = n; t.applyLod(); } break;
      case 'triplanar': for (const t of terrains) t.material.triplanar = b; break;
      case 'parallax': for (const t of terrains) t.material.parallax = b; break;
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
    if (o.reflections !== undefined) s.reflections = o.reflections;
    if (o.clouds !== undefined) s.clouds = o.clouds;
    if (o.postEffects !== undefined) s.postEffects = o.postEffects;
    if (o.antiAliasing !== undefined) s.antiAliasing = o.antiAliasing;
    if (o.terrainDetailDistance !== undefined) s.terrainDetailDistance.value = o.terrainDetailDistance;
    for (const t of terrains) {
      if (o.terrainLodBias !== undefined) { t.lodBias = QualityValue.round(t.lodBias * o.terrainLodBias); t.applyLod(); }
      if (o.triplanar !== undefined) t.material.triplanar = o.triplanar;
      if (o.parallax !== undefined) t.material.parallax = o.parallax;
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
