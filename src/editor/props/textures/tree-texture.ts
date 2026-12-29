/**
 * The generated tree atlas: bark on the left half (a tile that
 * joins itself), leaves on the right. For clumps the leaf half is leafy noise
 * (with leaves drawn on it when the recipe asks); for cards it is a cluster of leaves on transparent ground, cut out by alpha. Pure.
 */
import { TreeRecipe } from '../prop-types';
import { TexturePixels, TextureNoise } from './texture-noise';
import { TextureColor } from './texture-color';
import { BarkTexture } from './bark-texture';
import { FoliagePainter } from './foliage-painter';
import { BARK_GUTTER } from '../generators/tree/bark-uvs';

export const TREE_TILE = 512;
/** How deep the bark's relief looks. */
const BARK_DEPTH = 1.6;
/** The last bark made of each size. */
const lastBark = new Map<number, { seed: number; heights: Float32Array }>();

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
    const heights = TreeTexture.barkHeights(seed, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) TreeTexture.put(pixels, (y * width + x) * 4, TreeTexture.mix(dark, bark, heights[y * size + x]), 255);
    }
    if (recipe.leafShape !== 'clumps') {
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

  /**
   * The relief of the bark as a normal map, laid out as the atlas and half its
   * size; the leaves are flat.
   * @param seed The prop's seed.
   * @param size Side of one tile.
   */
  static relief(seed: number, size = TREE_TILE / 2): TexturePixels {
    const width = size * 2, pixels = new Uint8ClampedArray(width * size * 4);
    new Uint32Array(pixels.buffer).fill(0xffff8080);
    const heights = TreeTexture.barkHeights(seed, size);
    for (let y = 0; y < size; y++) {
      const above = ((y + size - 1) % size) * size, below = ((y + 1) % size) * size;
      for (let x = 0; x < size; x++) {
        const row = y * size, dx = heights[row + Math.max(x - 1, 0)] - heights[row + Math.min(x + 1, size - 1)];
        // Green is towards smaller v, as in given images.
        const n = [dx * BARK_DEPTH, (heights[below + x] - heights[above + x]) * BARK_DEPTH, 1], l = Math.hypot(...n);
        TreeTexture.put(pixels, (row * 2 + x) * 4, n.map((c) => (c / l + 1) * 127.5), 255);
      }
    }
    return { width, height: size, pixels };
  }

  /** The bark's height at each texel of its tile; the last ones made are kept, as changing a colour asks for the same. */
  private static barkHeights(seed: number, size: number): Float32Array {
    const last = lastBark.get(size);
    if (last?.seed === seed) return last.heights;
    const heights = new Float32Array(size * size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) heights[y * size + x] = BarkTexture.shade(TreeTexture.barkU(x, size), y / size, seed);
    }
    lastBark.set(size, { seed, heights });
    return heights;
  }

  /** Round the trunk, for a texel of the bark's tile: the gutters at its sides go on with the other side (the noise repeats). */
  private static barkU(x: number, size: number): number {
    return (x / size - BARK_GUTTER) / (1 - 2 * BARK_GUTTER);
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

