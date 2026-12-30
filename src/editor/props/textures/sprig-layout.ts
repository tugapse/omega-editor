/**
 * Leaves on a sprig: a stem that bends, twigs to both sides of it, and the
 * leaves along them, as on the end of a real branch. In tile widths, y down,
 * growing up from the middle of the tile's bottom. Pure.
 */
import { Foliage } from '../prop-types';
import { TextureNoise } from './texture-noise';

type P2 = [number, number];

/** A stem or twig: its points and its width at the foot, in tile widths. */
export interface SprigTwig { points: P2[]; width: number }

/** Where a leaf is joined and where it points. */
export interface SprigLeaf { x: number; y: number; angle: number; length: number }

export interface Sprig { twigs: SprigTwig[]; leaves: SprigLeaf[] }

const STEM_FOOT: P2 = [0.5, 1];
const STEM_LENGTH = 0.86;
/** Needles for each leaf the recipe counts: they are thin. */
const NEEDLES = 8;

/** Lays leaves out on a sprig. */
export class SprigLayout {
  /**
   * A sprig of a tree's foliage.
   * @param f The foliage: how many leaves, their length, how far they spread.
   * @param seed The prop's seed.
   */
  static make(f: Foliage, seed: number): Sprig {
    const rnd = (i: number, k: number): number => TextureNoise.hash(i, k, seed + 77);
    const needles = f.form === 'needle';
    const stem = SprigLayout.line(STEM_FOOT, -Math.PI / 2, STEM_LENGTH, (rnd(0, 0) - 0.5) * 0.5, 12);
    const twigs: SprigTwig[] = [{ points: stem, width: 0.02 }];
    const count = 9;
    for (let i = 0; i < count; i++) {
      const t = 0.12 + 0.8 * ((i + 0.3 * rnd(i, 1)) / count);
      const at = SprigLayout.at(stem, t), side = i % 2 ? 1 : -1;
      const lean = (needles ? 0.85 : 0.75) * (0.55 + 0.75 * f.spread) + (rnd(i, 2) - 0.5) * 0.25;
      // Longest a third of the way up: the sprig is an almond.
      const shape = Math.sin(Math.PI * Math.min(1, (t + 0.12) ** 0.8));
      const length = Math.max(0.07, 0.46 * shape * (0.35 + 0.65 * f.spread) * (0.85 + 0.3 * rnd(i, 3)));
      twigs.push({ points: SprigLayout.line([at.x, at.y], at.angle + side * lean, length, -side * 0.45, 8), width: 0.011 });
    }
    const total = twigs.reduce((sum, w) => sum + SprigLayout.length(w.points), 0);
    const wanted = f.count * (needles ? NEEDLES : 1);
    const leaves: SprigLeaf[] = [];
    const lift = (f.lift * Math.PI) / 180;
    twigs.forEach((twig, k) => {
      const n = Math.max(1, Math.round((wanted * SprigLayout.length(twig.points)) / total));
      for (let i = 0; i < n; i++) {
        const last = i === n - 1, id = k * 1000 + i;
        const from = k === 0 ? 0.3 : 0.12;
        const at = SprigLayout.at(twig.points, last ? 1 : from + (1 - from) * ((i + 0.6 * rnd(id, 4)) / n));
        const open = last ? 0 : (needles ? 0.85 : 0.95) * (0.75 + 0.5 * rnd(id, 5)) - lift;
        leaves.push({ x: at.x, y: at.y, angle: at.angle + (i % 2 ? open : -open), length: f.length * (0.7 + 0.45 * rnd(id, 6)) });
      }
    });
    return { twigs, leaves: SprigLayout.shuffled(leaves, seed) };
  }

  /** In no order, so leaves of all twigs lie over each other. */
  private static shuffled(leaves: SprigLeaf[], seed: number): SprigLeaf[] {
    return leaves.map((leaf, i) => ({ leaf, key: TextureNoise.hash(i, 9, seed) })).sort((a, b) => a.key - b.key).map((e) => e.leaf);
  }

  /** A line that turns by `turn` radians from its foot to its tip. */
  private static line(from: P2, angle: number, length: number, turn: number, steps: number): P2[] {
    const out: P2[] = [from];
    for (let i = 0; i < steps; i++) {
      const a = angle + (turn * i) / steps, [x, y] = out[i];
      out.push([x + (Math.cos(a) * length) / steps, y + (Math.sin(a) * length) / steps]);
    }
    return out;
  }

  private static length(points: P2[]): number {
    return points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0);
  }

  private static at(points: P2[], t: number): { x: number; y: number; angle: number } {
    const f = Math.min(Math.max(t, 0), 1) * (points.length - 1), i = Math.min(Math.floor(f), points.length - 2), k = f - i;
    const [a, b] = [points[i], points[i + 1]];
    return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, angle: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  }
}
