/**
 * The generated tree atlas: bark on the left half (streaks running up the
 * trunk), leaves on the right. For clumps the leaf half is leafy noise
 * (with leaves drawn on it when the recipe asks); for cards it is a cluster of leaves on transparent ground, cut out by alpha. Pure.
 */
import { TreeRecipe } from '../prop-types';
import { TexturePixels, TextureNoise } from './texture-noise';
import { TextureColor } from './texture-color';
import { FoliagePainter } from './foliage-painter';

export const TREE_TILE = 256;

/** Draws a tree's atlas: bark and leaves. */
export class TreeTexture {
  /**
   * The atlas of a tree recipe.
   * @param recipe The recipe (colours, leaf shape).
   * @param seed The prop's seed.
   * @param size Side of one tile.
   */
  static draw(recipe: TreeRecipe, seed: number, size = TREE_TILE): TexturePixels {
    const width = size * 2;
    const pixels = new Uint8ClampedArray(width * size * 4);
    const bark = TextureColor.parse(recipe.barkColor), dark = TextureColor.parse(recipe.barkDark);
    const leaf = TextureColor.parse(recipe.leafColor), leaf2 = TextureColor.parse(recipe.leafColor2);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = x / size, v = y / size;
        // Ridges run along v (up the branch): noise stretched along it.
        const ridge = TextureNoise.fbm(u, v * 0.15, 6, 4, seed);
        const groove = 1 - Math.min(Math.abs(TextureNoise.tile(u, v * 0.1, 10, seed + 5) - 0.5) * 7, 1);
        const t = Math.min(Math.max(0.2 + ridge * 0.9 - groove * 0.45, 0), 1);
        TreeTexture.put(pixels, (y * width + x) * 4, TreeTexture.mix(dark, bark, t), 255);
      }
    }
    if (recipe.leafShape === 'cards') {
      // The transparent ground keeps the leaves' colour, so filtering at their edges does not darken them.
      const ground = TreeTexture.mix(leaf, leaf2, 0.5);
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) TreeTexture.put(pixels, (y * width + x + size) * 4, ground, 0);
      FoliagePainter.twig({ out: { pixels, width, height: size }, x: size, size }, recipe, seed);
    } else {
      // Under drawn leaves the noise is the dark inside of the crown.
      const under = recipe.foliage.onClumps ? 0.55 : 1;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const u = x / size, v = y / size;
          const t = TextureNoise.fbm(u, v, 5, 4, seed + 11);
          const speck = TextureNoise.tile(u, v, 48, seed + 13);
          const shade = (0.72 + 0.28 * speck) * under;
          const c = TreeTexture.mix(leaf, leaf2, Math.min(Math.max((t - 0.35) * 2.2, 0), 1)).map((ch) => ch * shade);
          TreeTexture.put(pixels, (y * width + x + size) * 4, c, 255);
        }
      }
      if (recipe.foliage.onClumps) FoliagePainter.cover({ out: { pixels, width, height: size }, x: size, size }, recipe, seed);
    }
    return { width, height: size, pixels };
  }

  private static mix(a: number[], b: number[], t: number): number[] {
    return [0, 1, 2].map((c) => a[c] + (b[c] - a[c]) * t);
  }

  private static put(px: Uint8ClampedArray, i: number, rgb: number[], alpha: number): void {
    px[i] = rgb[0];
    px[i + 1] = rgb[1];
    px[i + 2] = rgb[2];
    px[i + 3] = alpha;
  }
}

