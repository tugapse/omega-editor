/** The picture of one face of a rock: its colour and its relief, to be put in its place in the texture. */
import { GUTTER, RockBox } from '../../generators/rock/rock-box';
import { RockFace, RockSkin } from '../../generators/rock/rock-skin';
import { RockSurface } from '../../generators/rock/rock-surface';
import { RockRecipe } from '../../prop-types';
import { TextureColor } from '../texture-color';
import { RockCoat } from './rock-coat';
import { FaceRelief, POINT, RockRelief } from './rock-relief';
import { STONE_PAINTS, StoneTone } from './stone-paints';

/** What to draw: a face of a rock, in a texture of `width` × `height` that `rocks` share. */
export interface ChartRequest {
  recipe: RockRecipe;
  seed: number;
  rock: number;
  rocks: number;
  face: number;
  width: number;
  height: number;
}

/** RGBA pixels and their place in the texture. */
export interface RockChart {
  x: number;
  y: number;
  width: number;
  height: number;
  albedo: Uint8ClampedArray<ArrayBuffer>;
  relief: Uint8ClampedArray<ArrayBuffer>;
}

export class RockCharts {
  private static last: { key: string; surface: RockSurface; skin: RockFace[] } | null = null;

  static draw({ recipe, seed, rock, rocks, face, width, height }: ChartRequest): RockChart {
    const { surface, skin } = RockCharts.shape(recipe, seed), coat = new RockCoat(recipe, seed), [across] = RockBox.grid(rocks);
    const light = TextureColor.parse(recipe.color), dark = TextureColor.parse(recipe.darkColor), paint = STONE_PAINTS[recipe.stone], tone: StoneTone = { light: 1, tint: [1, 1, 1] };
    const [l, t, r, b] = RockBox.rect(rocks, rock, face, recipe), gutter = Math.max(Math.round((GUTTER / across) * width), 1);
    const x = Math.max(Math.round(l * width) - gutter, 0), y = Math.max(Math.round(t * height) - gutter, 0), w = Math.min(Math.round(r * width) + gutter, width) - x, h = Math.min(Math.round(b * height) + gutter, height) - y;
    const step: [number, number] = [1 / width / (r - l), 1 / height / (b - t)], from: [number, number] = [((x + 0.5) / width - l) / (r - l), ((y + 0.5) / height - t) / (b - t)];
    const made = RockRelief.of(surface, face, skin[face], { width: w, height: h, from, step, span: [r - l, b - t] }), open = RockCharts.openness(made), { points, normals, tangent } = made;
    const out: RockChart = { x, y, width: w, height: h, albedo: new Uint8ClampedArray(w * h * 4), relief: new Uint8ClampedArray(w * h * 4) };
    // The pattern of a pebble is finer than that of a cliff, but not as much as their sizes.
    const s = 1 / Math.pow(Math.cbrt(recipe.width * recipe.height * recipe.depth), 0.6), rgb = [0, 0, 0], p = RockSurface.point();
    for (let j = 0, k = 0; j < h; j++) {
      for (let i = 0; i < w; i++, k++) {
        const q = k * POINT, n = k * 3, o = k * 4;
        p.x = points[q]; p.y = points[q + 1]; p.z = points[q + 2]; p.crack = points[q + 3]; p.layer = points[q + 4]; p.block = points[q + 5]; p.relief = points[q + 6];
        paint(p, s, seed, tone);
        const shade = Math.min(Math.max(tone.light * (1 - p.crack * 0.6) + Math.min(open[k], 0) * 0.9 + Math.max(open[k], 0) * 0.45, 0), 1.25);
        for (let c = 0; c < 3; c++) rgb[c] = (dark[c] + (light[c] - dark[c]) * shade) * tone.tint[c];
        const up = normals[n + 1], moss = coat.over(rgb, p, up, up * 0.6 + RockCharts.smoothUp(made, i, j) * 0.4, s), flat = 1 - moss * 0.45;
        out.albedo[o] = rgb[0]; out.albedo[o + 1] = rgb[1]; out.albedo[o + 2] = rgb[2]; out.albedo[o + 3] = 255;
        out.relief[o] = (tangent[n] * flat + 1) * 127.5; out.relief[o + 1] = (tangent[n + 1] * flat + 1) * 127.5; out.relief[o + 2] = (tangent[n + 2] + 1) * 127.5; out.relief[o + 3] = 255;
      }
    }
    return out;
  }

  /** The faces of a rock are asked for one after the other. */
  private static shape(recipe: RockRecipe, seed: number) {
    const key = JSON.stringify([recipe, seed]);
    if (RockCharts.last?.key !== key) {
      const surface = new RockSurface(recipe, seed);
      RockCharts.last = { key, surface, skin: RockSkin.of(recipe, seed, surface) };
    }
    return RockCharts.last!;
  }

  /** The way a wider area faces: that of a few texels around. */
  private static smoothUp({ normals, width, height }: FaceRelief, i: number, j: number): number {
    const d = Math.max(Math.round(width / 40), 1), at = (x: number, y: number) => normals[(Math.min(Math.max(y, 0), height - 1) * width + Math.min(Math.max(x, 0), width - 1)) * 3 + 1];
    return (at(i - d, j) + at(i + d, j) + at(i, j - d) + at(i, j + d)) / 4;
  }

  /** How far each place stands out of what is around it: worn and pale on edges, dark in hollows. About -0.5 to 0.5. */
  private static openness({ points, normals, width, height }: FaceRelief): Float32Array {
    const out = new Float32Array(width * height), clampX = (x: number) => Math.min(Math.max(x, 0), width - 1), clampY = (y: number) => Math.min(Math.max(y, 0), height - 1);
    for (const part of [90, 30]) {
      const d = Math.max(Math.round(width / part), 1);
      for (let j = 0, k = 0; j < height; j++) {
        for (let i = 0; i < width; i++, k++) {
          const p = k * POINT, n = k * 3;
          let sum = 0;
          for (let side = 0; side < 4; side++) {
            const q = (clampY(j + (side === 2 ? -d : side === 3 ? d : 0)) * width + clampX(i + (side === 0 ? -d : side === 1 ? d : 0))) * POINT;
            const x = points[q] - points[p], y = points[q + 1] - points[p + 1], z = points[q + 2] - points[p + 2], l = Math.hypot(x, y, z);
            if (l > 1e-9) sum -= (x * normals[n] + y * normals[n + 1] + z * normals[n + 2]) / l;
          }
          out[k] += sum / 8;
        }
      }
    }
    return out;
  }
}
