/**
 * The generated rock texture: grainy stone with darker cracks. With moss, a
 * second tile beside it is the same stone under moss (the rock generator maps
 * upward faces to it). Pure.
 */
import { RockRecipe } from '../prop-types';
import { TexturePixels, TextureNoise } from './texture-noise';
import { TextureColor } from './texture-color';

/** Side of one tile, in pixels. */
export const ROCK_TILE = 256;

/** Draws the rock texture. */
export class RockTexture {
  /**
   * The rock texture of a recipe.
   * @param recipe The rock recipe (colours, moss).
   * @param seed The prop's seed.
   * @param size Side of one tile in pixels.
   * @returns One tile, or two side by side when the recipe has moss.
   */
  static draw(recipe: RockRecipe, seed: number, size = ROCK_TILE): TexturePixels {
    const tiles = recipe.moss > 0 ? 2 : 1;
    const width = size * tiles;
    const pixels = new Uint8ClampedArray(width * size * 4);
    const light = TextureColor.parse(recipe.color), dark = TextureColor.parse(recipe.darkColor), moss = TextureColor.parse(recipe.mossColor);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = x / size, v = y / size;
        const grain = TextureNoise.fbm(u, v, 4, 5, seed);
        const speck = TextureNoise.tile(u, v, 64, seed + 7);
        const crack = 1 - Math.min(Math.abs(TextureNoise.fbm(u, v, 3, 3, seed + 3) - 0.5) * 14, 1);
        let t = 0.35 + grain * 0.75 + (speck - 0.5) * 0.25 - crack * 0.6;
        t = Math.min(Math.max(t, 0), 1);
        const rock = [0, 1, 2].map((c) => dark[c] + (light[c] - dark[c]) * t);
        RockTexture.write(pixels, (y * width + x) * 4, rock);
        if (tiles === 2) {
          // Moss in patches, thicker where the noise is high; the stone shows through.
          const cover = Math.min(Math.max((TextureNoise.fbm(u, v, 5, 4, seed + 11) - (1 - recipe.moss) * 0.6) * 3, 0), 1);
          const fuzz = 0.75 + TextureNoise.tile(u, v, 96, seed + 13) * 0.35;
          const mossed = [0, 1, 2].map((c) => rock[c] + (moss[c] * fuzz - rock[c]) * cover);
          RockTexture.write(pixels, (y * width + x + size) * 4, mossed);
        }
      }
    }
    return { pixels, width, height: size };
  }

  private static write(px: Uint8ClampedArray, i: number, rgb: number[]): void {
    px[i] = rgb[0];
    px[i + 1] = rgb[1];
    px[i + 2] = rgb[2];
    px[i + 3] = 255;
  }
}

