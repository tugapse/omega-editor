/**
 * The surface of a rock, in metres: a box or a ball with lumps, broken along
 * planes, laid down in layers, cracked, and rough. It is asked for at places
 * of the box (rock-box.ts): the mesh at a few, the texture at every texel, so
 * what is too small for the mesh is in the normal map, where it belongs.
 */
import { SeededRandom } from 'omega-game-engine';
import { RockRecipe } from '../../prop-types';
import { RockBox } from './rock-box';
import { RockCell, RockNoise } from './rock-noise';

/** A place on the surface. */
export interface RockPoint {
  x: number;
  y: number;
  z: number;
  /** How deep in a crack or a joint it is, 0 to 1. */
  crack: number;
  /** The layer it is in, and the block between cracks: a number of their own, 0 to 1. */
  layer: number;
  block: number;
  /** How far the small relief stands out, about -1 to 1. */
  relief: number;
}

interface Cut { x: number; y: number; z: number; at: number }

const step = (a: number, b: number, t: number) => { const k = Math.min(Math.max((t - a) / (b - a), 0), 1); return k * k * (3 - 2 * k); };
/** How far a ball's side goes on under the ground's height: rounded rocks narrow at the foot. */
const UNDER = 0.45;

export class RockSurface {
  static point(): RockPoint {
    return { x: 0, y: 0, z: 0, crack: 0, layer: 0, block: 0, relief: 0 };
  }

  private readonly box = new Float64Array(3);
  private readonly cell: RockCell = { edge: 0, id: 0 };
  private readonly under: number;
  private readonly foot: number;
  private readonly size: number;
  private readonly cuts: Cut[];

  constructor(private readonly recipe: RockRecipe, private readonly seed: number) {
    const { roundness, width, height, depth } = recipe;
    this.under = UNDER * roundness;
    this.foot = this.under * (1 - roundness + roundness / Math.hypot(1, this.under));
    this.size = Math.cbrt(width * height * depth);
    this.cuts = this.makeCuts();
  }

  /**
   * A place on the surface.
   * @param fine With the small relief, for the texture.
   */
  at(face: number, u: number, v: number, fine: boolean, out: RockPoint): RockPoint {
    const { box, recipe: r, size, seed } = this;
    RockBox.point(face, u, v, this.under, box);
    const [bx, by, bz] = box, l = Math.hypot(bx, by, bz), k = 1 - r.roundness + r.roundness / l;
    const up = Math.min(Math.max((by * k + this.foot) / (1 + this.foot), 0), 1), narrow = 1 - r.taper * Math.pow(up, 1.3);
    let x = bx * k * (r.width / 2) * narrow, y = up * r.height, z = bz * k * (r.depth / 2) * narrow;

    // Out of the rock: a box's, with its edges rounded off, or a ball's.
    const power = 1 + 5 * (1 - r.roundness), side = (t: number) => Math.sign(t) * Math.pow(Math.abs(t), power);
    let nx = side(bx) / r.width, ny = side(Math.max(by, 0)) / r.height, nz = side(bz) / r.depth;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    const push = (d: number, flat = 1) => { x += nx * d; y += ny * d * flat; z += nz * d; };

    const f = 1.3 / size;
    if (r.lumps > 0) {
      push(RockNoise.fractal(x * f + 5.2, y * f, z * f, 3, seed) * r.lumps * size * 0.34);
      // Bays and spurs from top to bottom: the sides are not those of the box.
      push(RockNoise.value(x * f * 1.15 + 2.7, y * f * 0.22, z * f * 1.15, seed + 11) * r.lumps * size * 0.24 * (1 - r.roundness * 0.7), 0);
    }
    this.cut(out, x, y, z);
    x = out.x; y = out.y; z = out.z;

    let crack = 0;
    const steep = Math.sqrt(Math.max(1 - ny * ny, 0));
    out.layer = 0.5;
    if (r.layers > 0) {
      const bend = RockNoise.fractal(x * f * 0.8, y * f * 0.3, z * f * 0.8, 2, seed + 50) * r.layerSize * 0.9;
      const even = (y + bend + x * 0.06) / r.layerSize, t = even + RockNoise.value(even * 0.55, 3.3, 8.1, seed + 51) * 0.62, i = Math.floor(t), s = t - i, edge = step(0.8, 1, s), { hash } = RockNoise;
      const stands = hash(i, 0, 0, seed + 60) * (1 - edge) + hash(i + 1, 0, 0, seed + 60) * edge;
      // Thinner ones inside each.
      const thin = t * 4.3, ti = Math.floor(thin), ts = thin - ti, thinner = hash(ti, 1, 0, seed + 61) * (1 - step(0.6, 1, ts)) + hash(ti + 1, 1, 0, seed + 61) * step(0.6, 1, ts);
      // Worn away here and there.
      const worn = 0.35 + 0.65 * step(-0.35, 0.3, RockNoise.fractal(x * f * 1.7, y * f * 1.2, z * f * 1.7, 2, seed + 52));
      const joint = Math.exp(-(((s - 0.9) / 0.06) ** 2)) * worn, deep = Math.min(r.layerSize * 1.1, size * 0.16);
      push(-r.layers * deep * steep * worn * (stands * 0.8 + thinner * 0.22 + joint * 0.35), 0);
      crack = Math.max(crack, joint * r.layers * steep);
      out.layer = hash(i, 2, 0, seed + 62) * 0.7 + hash(ti, 3, 0, seed + 63) * 0.3;
    }
    out.block = 0.5;
    if (r.cracks > 0) {
      const c = 1.9 / (size * r.blocks), wave = RockNoise.value(x * c * 2.3, y * c * 2.3, z * c * 2.3, seed + 70) * 0.07;
      const { edge, id } = RockNoise.cells(x * c + wave, y * c * r.upright + wave, z * c - wave, seed + 71, this.cell);
      // They open and close along the way: most blocks still hold to the next.
      const open = step(-0.25, 0.4, RockNoise.value(x * c * 0.9 + 4.4, y * c * 0.9, z * c * 0.9, seed + 72)), groove = (1 - step(0.004, 0.055, edge)) * open;
      push(-r.cracks * size * r.blocks * (id * 0.2 + groove * 0.035));
      crack = Math.max(crack, groove * Math.min(r.cracks * 1.6, 1));
      out.block = id;
    }
    // Rough: broken faces, then grain.
    const g = 3.2 / Math.pow(size, 0.75), rough = r.roughness * Math.pow(size, 0.75);
    const coarse = RockNoise.fractal(x * g, y * g, z * g, fine ? 5 : 2, seed + 80);
    push(rough * coarse * 0.06);
    out.relief = coarse;
    if (fine) {
      const pits = RockNoise.value(x * g * 9, y * g * 9, z * g * 9, seed + 90);
      push(rough * (Math.min(pits + 0.25, 0) * 0.012 + RockNoise.value(x * g * 40, y * g * 40, z * g * 40, seed + 91) * 0.0022));
      out.relief += Math.min(pits + 0.25, 0) * 0.5;
      // Hairlines, where the noise crosses zero.
      const h = Math.abs(RockNoise.fractal(x * g * 0.9 + 9, y * g * 0.9, z * g * 0.9, 3, seed + 95)), hair = (1 - step(0, 0.016, h)) * step(0.05, 0.4, coarse + 0.15);
      push(-rough * hair * 0.012);
      crack = Math.max(crack, hair * 0.55 * Math.min(r.roughness * 1.6, 1));
    }
    out.x = x;
    out.y = Math.max(y, 0);
    out.z = z;
    out.crack = crack;
    return out;
  }

  /** Breaks off what is past each plane. */
  private cut(out: RockPoint, x: number, y: number, z: number): void {
    const middle = this.recipe.height * 0.42, uneven = 1.8 / this.size;
    for (const c of this.cuts) {
      const past = x * c.x + (y - middle) * c.y + z * c.z - c.at;
      if (past <= -0.1 * this.size) continue;
      const by = past + RockNoise.value(x * uneven + c.at * 9, y * uneven, z * uneven, this.seed + 40) * 0.035 * this.size;
      if (by <= 0) continue;
      x -= c.x * by * 0.97; y -= c.y * by * 0.97; z -= c.z * by * 0.97;
    }
    out.x = x; out.y = y; out.z = z;
  }

  private makeCuts(): Cut[] {
    const { cuts, cutDepth, roundness, width, height, depth } = this.recipe, random = SeededRandom.create(this.seed * 131 + 17), half = [width / 2, height * 0.58, depth / 2];
    return Array.from({ length: Math.round(cuts) }, (_, i) => {
      const turn = i * 2.39996 + random() * 1.4, y = -0.25 + 1.2 * random() * random() + 0.15 * random(), flat = Math.sqrt(Math.max(1 - y * y, 0));
      const n = [Math.cos(turn) * flat, y, Math.sin(turn) * flat], reach = n.map((v, k) => Math.abs(v) * half[k]);
      const out = Math.hypot(...reach) * roundness + (reach[0] + reach[1] + reach[2]) * 0.88 * (1 - roundness);
      return { x: n[0], y: n[1], z: n[2], at: out * (1 - cutDepth * (0.15 + 0.85 * random())) };
    });
  }
}
