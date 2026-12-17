import { ErosionGround, ErosionRules } from 'omega-game-engine';
import { HeightBox } from './height-box';

/** How much the erosion rules act at each vertex. */
export class RuleWeights {
  /**
   * The rules' weight at a vertex (the engine's RuledErosion.weight), its height and
   * slope read from a height box; the terrain is asked only for its layers and
   * biomes, and only when the rules name some.
   * @param box The heights.
   * @param ground The terrain.
   * @param r The rules.
   * @param gi Global vertex column.
   * @param gj Global vertex row.
   * @param spacing Metres between vertices.
   * @param scratch Reused arrays.
   * @returns The weight (0 to 1).
   */
  static at(
    box: HeightBox, ground: ErosionGround, r: ErosionRules, gi: number, gj: number, spacing: number,
    scratch: { layers: Float32Array; biomes: Float32Array },
  ): number {
    const { heights: hs, has, W, H } = box;
    const i = gi - box.gi0, j = gj - box.gj0, k = j * W + i;
    if (i < 0 || j < 0 || i >= W || j >= H || !has[k]) return 0;
    const h = hs[k];
    const at = (ii: number, jj: number): number => (ii < 0 || jj < 0 || ii >= W || jj >= H || !has[jj * W + ii] ? h : hs[jj * W + ii]);
    // The vertex normal (l − r, 2s, d − u), as the grid's.
    const nx = at(i - 1, j) - at(i + 1, j), ny = 2 * spacing, nz = at(i, j - 1) - at(i, j + 1);
    const slope = Math.acos(Math.min(ny / Math.hypot(nx, ny, nz), 1)) * 180 / Math.PI;
    let w = RuleWeights.band(slope, r.slope[0], r.slope[1], r.fade) * RuleWeights.band(h, r.heights[0], r.heights[1], r.fade);
    if (w <= 0) return 0;
    const x = gi * spacing, z = gj * spacing;
    if (r.layers.length && ground.layerWeightsAt) {
      ground.layerWeightsAt(x, z, scratch.layers);
      let f = 0;
      for (const l of r.layers) f += scratch.layers[l] ?? 0;
      w *= Math.min(f, 1);
    }
    if (w > 0 && r.biomes.length && ground.biomeWeightsAt) {
      const b = ground.biomeWeightsAt(x, z, scratch.biomes);
      if (b) {
        let f = 0;
        for (const q of r.biomes) f += b[q] ?? 0;
        w *= Math.min(f, 1);
      }
    }
    return w;
  }

  private static band(v: number, lo: number, hi: number, fade: number): number {
    return RuleWeights.smoothstep(lo - fade, lo + fade, v) * (1 - RuleWeights.smoothstep(hi - fade, hi + fade, v));
  }

  private static smoothstep(a: number, b: number, x: number): number {
    if (b <= a) return x < a ? 0 : 1;
    const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
    return t * t * (3 - 2 * t);
  }
}
