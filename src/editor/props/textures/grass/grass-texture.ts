/**
 * The texture of a grass: blades side by side, from the foot (row 0) to the
 * tip, each of its own tone and the last one dry, with a vein in the middle;
 * and beside them what grows on its stems. Pure.
 */
import { BLADE_COLUMNS, DRY_COLUMN, GrassAtlas } from '../../generators/grass/grass-atlas';
import { GrassRecipe } from '../../prop-types';
import { TextureColor } from '../texture-color';
import { TextureNoise, TexturePixels } from '../texture-noise';
import { GrassHeadTexture } from './grass-head-texture';

type Rgb = [number, number, number];

/** Pixels of the blades, side by side and up. */
const BLADES = 128, HEIGHT = 128;
/** How the blades differ from the grass's colour, and what the dry one turns to (linear). */
const TONES: readonly Rgb[] = [[0.78, 0.85, 0.85], [1, 0.98, 0.94], [1.22, 1.13, 1]], DRY: Rgb = [0.34, 0.27, 0.1], DRYNESS = 0.7;

const linear = (v: number) => (v / 255) ** 2.2, encoded = (v: number) => 255 * Math.min(Math.max(v, 0), 1) ** (1 / 2.2);

export class GrassTexture {
  static draw(recipe: GrassRecipe, seed: number): TexturePixels {
    const heads = GrassAtlas.hasHeads(recipe), width = heads ? BLADES * 2 : BLADES, pixels = new Uint8ClampedArray(width * HEIGHT * 4);
    const base = TextureColor.parse(recipe.color).map(linear), tip = TextureColor.parse(recipe.tipColor).map(linear), wide = BLADES / BLADE_COLUMNS;
    for (let y = 0; y < HEIGHT; y++) {
      const up = y / (HEIGHT - 1), toTip = up * up * recipe.tipAmount;
      for (let x = 0; x < BLADES; x++) {
        const column = Math.floor(x / wide), across = Math.abs((((x % wide) + 0.5) / wide) * 2 - 1);
        const light = (0.88 + 0.2 * across) * (0.92 + 0.16 * TextureNoise.grid(x / BLADES, up, 32, 4, seed)), i = (y * width + x) * 4;
        for (let c = 0; c < 3; c++) {
          const fresh = base[c] + (tip[c] - base[c]) * toTip;
          pixels[i + c] = encoded((column === DRY_COLUMN ? fresh + (DRY[c] - fresh) * DRYNESS : fresh * TONES[column][c]) * light);
        }
        pixels[i + 3] = 255;
      }
    }
    const out = { pixels, width, height: HEIGHT };
    if (heads) GrassHeadTexture.draw(out, BLADES, recipe, seed);
    return out;
  }

  /** The colour the grass has as a whole (sRGB, 0 to 1). */
  static mean(recipe: GrassRecipe): Rgb {
    const base = TextureColor.parse(recipe.color).map(linear), tip = TextureColor.parse(recipe.tipColor).map(linear), third = recipe.tipAmount / 3;
    return [0, 1, 2].map((c) => {
      const fresh = base[c] + (tip[c] - base[c]) * third, mean = fresh + (DRY[c] - fresh) * DRYNESS * recipe.dry;
      return Math.round((encoded(mean) / 255) * 1000) / 1000;
    }) as Rgb;
  }

  static smooth(a: number, b: number, x: number): number {
    const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
    return t * t * (3 - 2 * t);
  }
}
