/**
 * The generated grass blade texture: u across the blade (a lighter vein in the
 * middle), v from the foot (row 0, darker) to the tip (turning to the tip
 * colour), with faint streaks along it. Pure.
 */
import { GrassRecipe } from '../prop-types';
import { TexturePixels, TextureNoise } from './texture-noise';
import { TextureColor } from './texture-color';

/** Draws the grass blade texture. */
export class GrassTexture {
  /**
   * The blade texture of a recipe.
   * @param recipe The grass recipe (colours).
   * @param seed The prop's seed.
   * @param width Pixels across.
   * @param height Pixels from foot to tip.
   */
  static draw(recipe: GrassRecipe, seed: number, width = 32, height = 64): TexturePixels {
    const pixels = new Uint8ClampedArray(width * height * 4);
    const base = TextureColor.parse(recipe.color), tip = TextureColor.parse(recipe.tipColor);
    for (let y = 0; y < height; y++) {
      const v = y / (height - 1);
      const foot = 1 - recipe.tipShade * (1 - GrassTexture.smooth(0, 0.55, v));
      const toTip = recipe.tipAmount * GrassTexture.smooth(0.45, 1, v);
      for (let x = 0; x < width; x++) {
        const u = x / (width - 1);
        const vein = 1 + 0.12 * (1 - Math.min(Math.abs(u - 0.5) * 6, 1));
        const streak = 0.92 + 0.16 * TextureNoise.tile(u, v * 0.25, 8, seed);
        const i = (y * width + x) * 4;
        for (let c = 0; c < 3; c++) {
          const col = base[c] + (tip[c] - base[c]) * toTip;
          pixels[i + c] = col * foot * vein * streak;
        }
        pixels[i + 3] = 255;
      }
    }
    return { pixels, width, height };
  }

  private static smooth(a: number, b: number, x: number): number {
    const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
    return t * t * (3 - 2 * t);
  }
}

