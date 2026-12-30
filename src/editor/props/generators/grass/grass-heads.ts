/** Stems with something on them: an ear of seeds, a flower or the leaves of a clover. */
import { BladeLevel, SeededRandom } from 'omega-game-engine';
import { VertexExtra } from '../../bake/mesh-bake';
import { GrassHeadKind, GrassRecipe } from '../../prop-types';
import { GrassAtlas } from './grass-atlas';
import { GrassMesh } from './grass-mesh';

type Vec3 = [number, number, number];

/** How each kind stands: how much shorter some stems are, how far they lean, how far the head turns from the sky, and the pieces of a stem. */
const STANDS: Record<Exclude<GrassHeadKind, 'none'>, { shorter: number; lean: number; tilt: number; pieces: number }> = {
  ears: { shorter: 0.3, lean: 0.3, tilt: 0, pieces: 3 },
  flowers: { shorter: 0.35, lean: 0.25, tilt: 0.6, pieces: 3 },
  clover: { shorter: 0.5, lean: 0.3, tilt: 0.3, pieces: 1 },
};
/** Metres across a stem, half of it. */
const STEM = 0.0012;
/** An ear's width over its length, and how deep a flower is over its width. */
const EAR_WIDTH = 0.24, CUP = 0.16;

/** What the stems of a tuft are made for. */
export interface HeadsRequest {
  seed: number;
  level: BladeLevel;
  /** How far down a blade its colour is darkened, 0 to 1 at the tip. */
  shade(up: number): number;
  whole: boolean;
}

export class GrassHeads {
  static add(mesh: GrassMesh, recipe: GrassRecipe, { seed, level, shade, whole }: HeadsRequest): void {
    const { kind, count, size } = recipe.heads;
    if (kind === 'none') return;
    const random = SeededRandom.create(seed * 31 + 7), kept = Math.max(1, Math.round(count * level.share)), stands = STANDS[kind];
    const reach = recipe.width / 2 / recipe.height, half = (STEM * level.wider) / recipe.height, large = (size * Math.sqrt(level.wider)) / recipe.height;
    for (let i = 0; i < count; i++) {
      const r = [random(), random(), random(), random(), random(), random()];
      if (i >= kept) continue;
      const turn = i * 2.39996 + r[0], away = recipe.spread * Math.sqrt((i + 0.3 + r[1] * 0.6) / count) * reach;
      const out: Vec3 = [Math.cos(turn), 0, Math.sin(turn)], height = 1 - stands.shorter * r[2], lean = stands.lean * (0.3 + r[3] * 0.7) * reach;
      const at = (t: number): Vec3 => [out[0] * (away + lean * t * t), height * t, out[2] * (away + lean * t * t)];
      const baked = (up: number, tint = 0.5) => ({ tint, windLevel: up * up, windPhase: r[4], ao: shade(up) });

      const pieces = Math.min(level.segments, stands.pieces), side: Vec3 = [-out[2], 0, out[0]];
      for (let k = 0; k <= pieces; k++) {
        const t = k / pieces, p = at(t), first = mesh.positions.length / 3;
        for (const s of [-1, 1]) mesh.vertex([p[0] + side[0] * half * s, p[1], p[2] + side[2] * half * s], [out[0] * 0.3, 1, out[2] * 0.3], [GrassAtlas.bladeU(recipe, 0, (s + 1) / 2, whole), t], baked(t));
        if (k) { mesh.triangle(first - 2, first - 1, first + 1); mesh.triangle(first - 2, first + 1, first); }
      }
      const extra = baked(1, 0.44 + r[5] * 0.14);
      if (kind === 'ears') GrassHeads.ear(mesh, at(1), GrassHeads.unit([out[0] * lean * 2, height, out[2] * lean * 2]), out, side, large, extra, whole);
      else GrassHeads.cup(mesh, at(1), out, side, stands.tilt * (0.5 + r[3]), large * (0.8 + r[5] * 0.4), level.share === 1, extra, whole);
    }
  }

  /** Two planes along the stem, one across the other. */
  private static ear(mesh: GrassMesh, tip: Vec3, up: Vec3, out: Vec3, side: Vec3, length: number, extra: VertexExtra, whole: boolean): void {
    for (const across of [out, side]) {
      const corner = (x: number, y: number) => {
        const w = (x - 0.5) * length * EAR_WIDTH, h = (y - 0.75) * length;
        return mesh.vertex([tip[0] + across[0] * w + up[0] * h, tip[1] + up[1] * h, tip[2] + across[2] * w + up[2] * h], [out[0] * 0.3, 1, out[2] * 0.3], GrassAtlas.headUv(x, y, whole), extra);
      };
      const [a, b, c, d] = [corner(0, 0), corner(1, 0), corner(1, 1), corner(0, 1)];
      mesh.triangle(a, b, c);
      mesh.triangle(a, c, d);
    }
  }

  /** A square turned to the sky, with its middle lower than its corners; far away, a flat one. */
  private static cup(mesh: GrassMesh, tip: Vec3, out: Vec3, side: Vec3, tilt: number, size: number, deep: boolean, extra: VertexExtra, whole: boolean): void {
    const c = Math.cos(tilt), s = Math.sin(tilt), up: Vec3 = [out[0] * s, c, out[2] * s], along: Vec3 = [out[0] * c, -s, out[2] * c];
    const point = (x: number, y: number, deep: number): Vec3 => {
      const a = (x - 0.5) * size, b = (y - 0.5) * size;
      return [0, 1, 2].map((i) => tip[i] + side[i] * a + along[i] * b + up[i] * (deep * size)) as Vec3;
    };
    const corners = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y]) => mesh.vertex(point(x, y, deep ? CUP : 0), up, GrassAtlas.headUv(x, y, whole), extra));
    if (!deep) {
      mesh.triangle(corners[0], corners[1], corners[2]);
      mesh.triangle(corners[0], corners[2], corners[3]);
      return;
    }
    const middle = mesh.vertex(point(0.5, 0.5, 0), up, GrassAtlas.headUv(0.5, 0.5, whole), extra);
    corners.forEach((v, i) => mesh.triangle(middle, v, corners[(i + 1) % 4]));
  }

  private static unit(v: Vec3): Vec3 {
    const l = Math.hypot(...v) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  }
}
