/**
 * Draws a tree's leaves into a texture tile: where each one goes (round a
 * twig, in pairs, as a fan, or all over for clumps) and its texels. Pure.
 */
import { Foliage, TreeRecipe } from '../prop-types';
import { FORM_WIDTH, leafReach } from './leaf-forms';
import { hash2, parseHex, TexturePixels } from './texture-noise';

/** One leaf: its middle and half length in tile widths, its direction (y down) and its shade. */
interface Leaf { x: number; y: number; half: number; angle: number; tone: number; light: number }

/** A square part of a texture to draw in. */
export interface Tile { out: TexturePixels; x: number; size: number }

/** Texels kept clear round a tile that does not repeat. */
const MARGIN = 2;
/** Where the twig ends at the top. */
const TWIG_TOP = 0.1;

/**
 * Draws the leaves of a card: a twig standing on the tile's bottom, on
 * whatever is there.
 * @param tile Where to draw.
 * @param recipe The tree.
 * @param seed The prop's seed.
 */
export function drawTwig(tile: Tile, recipe: TreeRecipe, seed: number): void {
  const f = recipe.foliage;
  const origin = f.layout === 'fan' ? FAN_ORIGIN : TWIG_TOP;
  if (f.twig > 0) drawStem(tile, parseHex(recipe.barkColor), f.twig * 0.025, origin);
  const leaves = f.layout === 'pairs' ? pairs(f, seed) : f.layout === 'fan' ? fan(f, seed) : scattered(f, seed);
  draw(tile, recipe, leaves, false);
}

/**
 * Covers a tile with leaves in every direction, going on at the other side of
 * its edges.
 * @param tile Where to draw.
 * @param recipe The tree.
 * @param seed The prop's seed.
 */
export function drawCover(tile: Tile, recipe: TreeRecipe, seed: number): void {
  const f = recipe.foliage;
  const leaves: Leaf[] = [];
  for (let i = 0; i < f.count * 5; i++) {
    leaves.push({
      x: hash2(i, 1, seed), y: hash2(i, 2, seed), half: f.length * 0.35 * (0.76 + 0.48 * hash2(i, 3, seed)),
      angle: hash2(i, 6, seed) * Math.PI * 2, ...shade(f, i, seed),
    });
  }
  draw(tile, recipe, leaves, true);
}

const FAN_ORIGIN = 0.72;
const rad = (degrees: number): number => (degrees * Math.PI) / 180;

const shade = (f: Foliage, i: number, seed: number): Pick<Leaf, 'tone' | 'light'> => ({
  tone: 0.5 + (hash2(i, 4, seed) - 0.5) * f.variation,
  light: 0.925 + (hash2(i, 5, seed) - 0.5) * 0.25 * f.variation,
});

const keepIn = (at: number, reach: number): number => Math.min(Math.max(at, Math.min(reach + 0.01, 0.5)), Math.max(0.99 - reach, 0.5));

/** Round a twig up the middle, turned away from it. */
function scattered(f: Foliage, seed: number): Leaf[] {
  return Array.from({ length: f.count }, (_, i) => {
    const r1 = hash2(i, 1, seed), side = hash2(i, 2, seed) - 0.5, r3 = hash2(i, 3, seed);
    const along = 0.12 + 0.8 * r1;
    const off = side * f.spread * Math.sin(along * Math.PI);
    const down = Math.abs(side) * 1.6 + Math.abs(off) * 1.5 - rad(f.lift);
    const half = f.length * (0.38 + 0.24 * r3), angle = side < 0 ? Math.PI - down : down;
    // Moved in where the tile's edge would cut the leaf.
    const wide = half * FORM_WIDTH[f.form] * f.width;
    const rx = Math.hypot(half * Math.cos(angle), wide * Math.sin(angle)), ry = Math.hypot(half * Math.sin(angle), wide * Math.cos(angle));
    return { x: keepIn(0.5 + off, rx), y: keepIn(1 - along, ry), half, angle, ...shade(f, i, seed) };
  });
}

/** Opposite each other up a twig, with one at its end. */
function pairs(f: Foliage, seed: number): Leaf[] {
  const rows = Math.max(1, Math.floor(f.count / 2));
  const leaves: Leaf[] = [];
  for (let i = 0; i < f.count; i++) {
    const last = i === f.count - 1 && f.count % 2 === 1;
    const t = rows === 1 ? 0.5 : Math.floor(i / 2) / (rows - 1);
    const jitter = (hash2(i, 1, seed) - 0.5) * 0.16;
    const out = rad(90 * f.spread - f.lift) + jitter;
    const angle = -Math.PI / 2 + (last ? jitter : i % 2 ? out : -out);
    // Shorter at both ends of the twig.
    const half = (f.length / 2) * (0.55 + 0.45 * Math.sin(Math.PI * (0.15 + 0.75 * t))) * (0.92 + 0.16 * hash2(i, 3, seed));
    leaves.push(from(0.5, last ? TWIG_TOP + f.length * 0.6 : 0.93 - (0.93 - TWIG_TOP - 0.04) * t, angle, half, shade(f, i, seed)));
  }
  return leaves;
}

/** From one point, spread like a hand. */
function fan(f: Foliage, seed: number): Leaf[] {
  return Array.from({ length: f.count }, (_, i) => {
    const t = f.count === 1 ? 0 : (i / (f.count - 1)) * 2 - 1;
    // The outer ones first, so the middle one lies on top.
    const at = (i % 2 ? -1 : 1) * (1 - Math.floor(i / 2) / Math.max(1, Math.floor(f.count / 2)));
    const side = f.count === 1 ? t : at;
    const angle = -Math.PI / 2 + side * (rad(150 * f.spread) - rad(f.lift) * Math.abs(side)) + (hash2(i, 1, seed) - 0.5) * 0.08;
    return from(0.5, FAN_ORIGIN, angle, (f.length / 2) * (1 - 0.3 * Math.abs(side)), shade(f, i, seed));
  });
}

/** A leaf growing from a point, short enough to stay in the tile. */
function from(x: number, y: number, angle: number, half: number, look: Pick<Leaf, 'tone' | 'light'>): Leaf {
  const dx = Math.cos(angle), dy = Math.sin(angle);
  const room = (at: number, d: number): number => (d > 1e-6 ? (0.985 - at) / d : d < -1e-6 ? (at - 0.015) / -d : Infinity);
  const h = Math.max(0.005, Math.min(half, room(x, dx) / 2, room(y, dy) / 2));
  return { x: x + dx * h, y: y + dy * h, half: h, angle, ...look };
}

function draw({ out, x: left, size }: Tile, recipe: TreeRecipe, leaves: Leaf[], wrap: boolean): void {
  const f = recipe.foliage;
  const a = parseHex(recipe.leafColor), b = parseHex(recipe.leafColor2);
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
        const edge = leafReach(f.form, k, w, f.teeth);
        if (edge > 1) continue;
        let light = 0.9 + 0.1 * (1 - edge);
        if (edge < 0.12) light *= 1 - 0.3 * f.veins;
        else if (ribs > 0 && f.form !== 'needle') {
          const rib = k * 4 - Math.abs(w) * 1.6;
          if (rib - Math.floor(rib) < 0.14) light *= 1 - 0.28 * ribs;
        }
        put(out, left + x, y, colour, light);
      }
    }
  }
}

/** The twig: thinner towards its end. */
function drawStem({ out, x: left, size }: Tile, colour: number[], thickness: number, top: number): void {
  for (let y = Math.ceil(top * size); y < size - MARGIN; y++) {
    const half = Math.max(0.5, thickness * size * (0.35 + (0.65 * (y / size - top)) / (1 - top)));
    for (let x = Math.ceil(size / 2 - half); x <= size / 2 + half; x++) {
      put(out, left + x, y, colour, 1.05 - 0.35 * Math.abs((x - size / 2) / half));
    }
  }
}

function put(out: TexturePixels, x: number, y: number, colour: number[], light: number): void {
  const i = (y * out.width + x) * 4;
  for (let c = 0; c < 3; c++) out.pixels[i + c] = colour[c] * light;
  out.pixels[i + 3] = 255;
}
