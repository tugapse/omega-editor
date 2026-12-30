import { QUALITY_PRESETS, QualityOverrides, RenderQuality } from 'omega-game-engine';
import { QUALITIES } from './quality-model';
import { QualityValue } from './quality-value';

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
      reflections: p.pipeline.reflections,
      clouds: p.pipeline.clouds,
      postEffects: p.pipeline.postEffects,
      terrainDetailDistance: p.pipeline.terrainDetailDistance,
      terrainLodBias: ratio(p.terrain.lodBias, h.terrain.lodBias),
      triplanar: p.terrain.triplanar,
      parallax: p.terrain.parallax,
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
