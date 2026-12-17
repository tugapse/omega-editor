/**
 * Draws a tree's leaves into a texture tile: where each one goes (round a
 * twig, in pairs, as a fan, or all over for clumps) and its texels. Pure.
 */
import { Foliage, TreeRecipe } from '../prop-types';
import { FORM_WIDTH, LeafOutline } from './leaf-outline';
import { TexturePixels, TextureNoise } from './texture-noise';
import { TextureColor } from './texture-color';

/** One leaf: its middle and half length in tile widths, its direction (y down) and its shade. */
interface Leaf { x: number; y: number; half: number; angle: number; tone: number; light: number }

/** A square part of a texture to draw in. */
export interface Tile { out: TexturePixels; x: number; size: number }

/** Texels kept clear round a tile that does not repeat. */
const MARGIN = 2;
/** Where the twig ends at the top. */
const TWIG_TOP = 0.1;

/** Draws leaves into a texture tile. */
export class FoliagePainter {
  /**
   * Draws the leaves of a card: a twig standing on the tile's bottom, on
   * whatever is there.
   * @param tile Where to draw.
   * @param recipe The tree.
   * @param seed The prop's seed.
   */
  static twig(tile: Tile, recipe: TreeRecipe, seed: number): void {
    const f = recipe.foliage;
    const origin = f.layout === 'fan' ? FAN_ORIGIN : TWIG_TOP;
    if (f.twig > 0) FoliagePainter.stem(tile, TextureColor.parse(recipe.barkColor), f.twig * 0.025, origin);
    const leaves = f.layout === 'pairs' ? FoliagePainter.pairs(f, seed) : f.layout === 'fan' ? FoliagePainter.fan(f, seed) : FoliagePainter.scattered(f, seed);
    FoliagePainter.draw(tile, recipe, leaves, false);
  }

  /**
   * Covers a tile with leaves in every direction, going on at the other side of
   * its edges.
   * @param tile Where to draw.
   * @param recipe The tree.
   * @param seed The prop's seed.
   */
  static cover(tile: Tile, recipe: TreeRecipe, seed: number): void {
    const f = recipe.foliage;
    const leaves: Leaf[] = [];
    for (let i = 0; i < f.count * 5; i++) {
      leaves.push({
        x: TextureNoise.hash(i, 1, seed), y: TextureNoise.hash(i, 2, seed), half: f.length * 0.35 * (0.76 + 0.48 * TextureNoise.hash(i, 3, seed)),
        angle: TextureNoise.hash(i, 6, seed) * Math.PI * 2, ...FoliagePainter.shade(f, i, seed),
      });
    }
    FoliagePainter.draw(tile, recipe, leaves, true);
  }

  private static radians(degrees: number): number {
    return (degrees * Math.PI) / 180;
  }

  private static shade(f: Foliage, i: number, seed: number): Pick<Leaf, 'tone' | 'light'> {
    return {
      tone: 0.5 + (TextureNoise.hash(i, 4, seed) - 0.5) * f.variation,
      light: 0.925 + (TextureNoise.hash(i, 5, seed) - 0.5) * 0.25 * f.variation,
    };
  }

  private static keepIn(at: number, reach: number): number {
    return Math.min(Math.max(at, Math.min(reach + 0.01, 0.5)), Math.max(0.99 - reach, 0.5));
  }

  /** Round a twig up the middle, turned away from it. */
  private static scattered(f: Foliage, seed: number): Leaf[] {
    return Array.from({ length: f.count }, (_, i) => {
      const r1 = TextureNoise.hash(i, 1, seed), side = TextureNoise.hash(i, 2, seed) - 0.5, r3 = TextureNoise.hash(i, 3, seed);
      const along = 0.12 + 0.8 * r1;
      const off = side * f.spread * Math.sin(along * Math.PI);
      const down = Math.abs(side) * 1.6 + Math.abs(off) * 1.5 - FoliagePainter.radians(f.lift);
      const half = f.length * (0.38 + 0.24 * r3), angle = side < 0 ? Math.PI - down : down;
      // Moved in where the tile's edge would cut the leaf.
      const wide = half * FORM_WIDTH[f.form] * f.width;
      const rx = Math.hypot(half * Math.cos(angle), wide * Math.sin(angle)), ry = Math.hypot(half * Math.sin(angle), wide * Math.cos(angle));
      return { x: FoliagePainter.keepIn(0.5 + off, rx), y: FoliagePainter.keepIn(1 - along, ry), half, angle, ...FoliagePainter.shade(f, i, seed) };
    });
  }

  /** Opposite each other up a twig, with one at its end. */
  private static pairs(f: Foliage, seed: number): Leaf[] {
    const rows = Math.max(1, Math.floor(f.count / 2));
    const leaves: Leaf[] = [];
    for (let i = 0; i < f.count; i++) {
      const last = i === f.count - 1 && f.count % 2 === 1;
      const t = rows === 1 ? 0.5 : Math.floor(i / 2) / (rows - 1);
      const jitter = (TextureNoise.hash(i, 1, seed) - 0.5) * 0.16;
      const out = FoliagePainter.radians(90 * f.spread - f.lift) + jitter;
      const angle = -Math.PI / 2 + (last ? jitter : i % 2 ? out : -out);
      // Shorter at both ends of the twig.
      const half = (f.length / 2) * (0.55 + 0.45 * Math.sin(Math.PI * (0.15 + 0.75 * t))) * (0.92 + 0.16 * TextureNoise.hash(i, 3, seed));
      leaves.push(FoliagePainter.leafFrom(0.5, last ? TWIG_TOP + f.length * 0.6 : 0.93 - (0.93 - TWIG_TOP - 0.04) * t, angle, half, FoliagePainter.shade(f, i, seed)));
    }
    return leaves;
  }

  /** From one point, spread like a hand. */
  private static fan(f: Foliage, seed: number): Leaf[] {
    return Array.from({ length: f.count }, (_, i) => {
      const t = f.count === 1 ? 0 : (i / (f.count - 1)) * 2 - 1;
      // The outer ones first, so the middle one lies on top.
      const at = (i % 2 ? -1 : 1) * (1 - Math.floor(i / 2) / Math.max(1, Math.floor(f.count / 2)));
      const side = f.count === 1 ? t : at;
      const angle = -Math.PI / 2 + side * (FoliagePainter.radians(150 * f.spread) - FoliagePainter.radians(f.lift) * Math.abs(side)) + (TextureNoise.hash(i, 1, seed) - 0.5) * 0.08;
      return FoliagePainter.leafFrom(0.5, FAN_ORIGIN, angle, (f.length / 2) * (1 - 0.3 * Math.abs(side)), FoliagePainter.shade(f, i, seed));
    });
  }

  /** A leaf growing from a point, short enough to stay in the tile. */
  private static leafFrom(x: number, y: number, angle: number, half: number, look: Pick<Leaf, 'tone' | 'light'>): Leaf {
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const room = (at: number, d: number): number => (d > 1e-6 ? (0.985 - at) / d : d < -1e-6 ? (at - 0.015) / -d : Infinity);
    const h = Math.max(0.005, Math.min(half, room(x, dx) / 2, room(y, dy) / 2));
    return { x: x + dx * h, y: y + dy * h, half: h, angle, ...look };
  }

  private static draw({ out, x: left, size }: Tile, recipe: TreeRecipe, leaves: Leaf[], wrap: boolean): void {
    const f = recipe.foliage;
    const a = TextureColor.parse(recipe.leafColor), b = TextureColor.parse(recipe.leafColor2);
    const natural = FORM_WIDTH[f.form] * f.width;
    const ribs = Math.max(0, f.veins - 0.5) * 2;
    for (const leaf of leaves) {
      const colour = [0, 1, 2].map((c) => (a[c] + (b[c] - a[c]) * leaf.tone) * leaf.light);
      const cos = Math.cos(leaf.angle), sin = Math.sin(leaf.angle);
      // At least a texel wide, or needles break up.
      const half = leaf.half * size, wide = Math.max(half * natural, 1);
      // Maple lobes reach past the half width.
      const reach = Math.ceil(Math.hypot(half, wide * 1.3));
      const cx = Math.round(leaf.x * size), cy = Math.round(leaf.y * size);
      for (let dy = -reach; dy <= reach; dy++) {
        for (let dx = -reach; dx <= reach; dx++) {
          let x = cx + dx, y = cy + dy;
          if (wrap) {
            x = ((x % size) + size) % size;
            y = ((y % size) + size) % size;
          } else if (x < MARGIN || y < MARGIN || x >= size - MARGIN || y >= size - MARGIN) continue;
          const k = (dx * cos + dy * sin) / half, w = (dy * cos - dx * sin) / wide;
          const edge = LeafOutline.reach(f.form, k, w, f.teeth);
          if (edge > 1) continue;
          let light = 0.9 + 0.1 * (1 - edge);
          if (edge < 0.12) light *= 1 - 0.3 * f.veins;
          else if (ribs > 0 && f.form !== 'needle') {
            const rib = k * 4 - Math.abs(w) * 1.6;
            if (rib - Math.floor(rib) < 0.14) light *= 1 - 0.28 * ribs;
          }
          FoliagePainter.put(out, left + x, y, colour, light);
        }
      }
    }
  }

  /** The twig: thinner towards its end. */
  private static stem({ out, x: left, size }: Tile, colour: number[], thickness: number, top: number): void {
    for (let y = Math.ceil(top * size); y < size - MARGIN; y++) {
      const half = Math.max(0.5, thickness * size * (0.35 + (0.65 * (y / size - top)) / (1 - top)));
      for (let x = Math.ceil(size / 2 - half); x <= size / 2 + half; x++) {
        FoliagePainter.put(out, left + x, y, colour, 1.05 - 0.35 * Math.abs((x - size / 2) / half));
      }
    }
  }

  private static put(out: TexturePixels, x: number, y: number, colour: number[], light: number): void {
    const i = (y * out.width + x) * 4;
    for (let c = 0; c < 3; c++) out.pixels[i + c] = colour[c] * light;
    out.pixels[i + 3] = 255;
  }
}

const FAN_ORIGIN = 0.72;

