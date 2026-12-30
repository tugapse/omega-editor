/** Draws what grows on the stems of a grass, on nothing: an ear of seeds, a flower or a clover's three leaves. Pure. */
import { GrassHeadKind, GrassRecipe } from '../../prop-types';
import { TextureColor } from '../texture-color';
import { TextureNoise, TexturePixels } from '../texture-noise';

/** What there is at a place of the picture: how light the head's colour is, or a colour of its own; null for nothing. */
type Spot = { light: number; own?: readonly number[] } | null;

const CENTRE = [226, 168, 38], PETALS = 13, LEAFLETS = 3;

/** An ellipse at (x, y), turned: how far from its middle a place is, 1 at its edge. */
function oval(px: number, py: number, x: number, y: number, turn: number, long: number, wide: number): number {
  const dx = px - x, dy = py - y, c = Math.cos(turn), s = Math.sin(turn);
  return Math.hypot((dx * c + dy * s) / long, (dy * c - dx * s) / wide);
}

/** Seeds up both sides of a stalk, the smaller the higher. x and y from 0 to 1, y up. */
function ear(x: number, y: number, seed: number): Spot {
  const rows = 11;
  let found: Spot = Math.abs(x - 0.5) < 0.02 && y < 0.9 ? { light: 0.75 } : null;
  for (let i = 0; i < rows; i++) {
    const at = 0.06 + (i / rows) * 0.86, small = 1 - 0.55 * (i / rows);
    for (const side of [-1, 0, 1]) {
      const r = TextureNoise.hash(i, side + 2, seed), away = side * (0.1 + 0.16 * r) * small;
      const d = oval(x, y, 0.5 + away, at + 0.04 + 0.03 * r, Math.PI / 2 - side * 0.5, 0.07 * small + 0.02, 0.055 * small + 0.015);
      if (d < 1) found = { light: 0.78 + 0.3 * r + 0.12 * (1 - d) };
    }
  }
  return found;
}

/** Petals round a yellow middle. x and y from the middle, 1 at the edge. */
function flower(x: number, y: number, seed: number): Spot {
  const away = Math.hypot(x, y), turn = Math.atan2(y, x) / (Math.PI * 2) + 1;
  if (away < 0.27) return { light: 1, own: CENTRE.map((c) => c * (0.8 + 0.3 * TextureNoise.tile(x + 1, y + 1, 9, seed) - 0.25 * away)) };
  for (const [offset, length, light] of [[0, 0.96, 1], [0.5, 0.88, 0.86]]) {
    const place = turn * PETALS + offset, petal = Math.floor(place) % PETALS, across = Math.abs(place - Math.floor(place) - 0.5) * 2;
    const end = length * (0.9 + 0.1 * TextureNoise.hash(petal, 3, seed + offset * 2));
    // Round at the end, narrow at the middle.
    const half = Math.min(1, 0.6 + away * 0.45) * Math.sqrt(Math.max(0, 1 - Math.max(0, (away - end + 0.18) / 0.18) ** 2));
    if (away < end && across < half) return { light: light * (0.82 + 0.18 * away) * (1 - 0.1 * across) };
  }
  return null;
}

/** Three round leaves, notched, with a paler band. x and y from the middle, 1 at the edge. */
function clover(x: number, y: number, seed: number): Spot {
  for (let i = 0; i < LEAFLETS; i++) {
    const turn = (i / LEAFLETS) * Math.PI * 2 + 0.5, along = x * Math.cos(turn) + y * Math.sin(turn), across = Math.abs(y * Math.cos(turn) - x * Math.sin(turn));
    if (along < 0) continue;
    const t = along / 0.95, notch = 0.1 * Math.max(0, 1 - across / 0.14);
    if (t > 1 - notch || across > 0.52 * Math.sin(Math.PI * Math.min(1, t * 0.82 + 0.04)) ** 0.8) continue;
    const band = Math.exp(-(((t - 0.55 + across * 0.35) / 0.07) ** 2)), vein = across < 0.018 ? 0.12 : 0;
    return { light: 0.8 + 0.22 * t + 0.35 * band + vein + 0.06 * TextureNoise.hash(i, 5, seed) };
  }
  return null;
}

const SHAPES: Record<Exclude<GrassHeadKind, 'none'>, (x: number, y: number, seed: number) => Spot> = {
  ears: ear,
  flowers: (x, y, seed) => flower(x * 2 - 1, y * 2 - 1, seed),
  clover: (x, y, seed) => clover(x * 2 - 1, y * 2 - 1, seed),
};

export class GrassHeadTexture {
  /**
   * Draws a head in a texture, from the column `left` to its right edge.
   * @param into The texture.
   */
  static draw({ pixels, width, height }: TexturePixels, left: number, { heads }: GrassRecipe, seed: number): void {
    if (heads.kind === 'none') return;
    const color = TextureColor.parse(heads.color), shape = SHAPES[heads.kind];
    for (let y = 0; y < height; y++) {
      for (let x = left; x < width; x++) {
        const spot = shape((x - left + 0.5) / (width - left), (y + 0.5) / height, seed), i = (y * width + x) * 4;
        // Around it, its colour with nothing of it: the edges do not darken.
        for (let c = 0; c < 3; c++) pixels[i + c] = spot?.own?.[c] ?? color[c] * (spot?.light ?? 0.9);
        pixels[i + 3] = spot ? 255 : 0;
      }
    }
  }
}
