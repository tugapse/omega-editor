/**
 * The generated bark: ridges up the trunk with furrows between them and short
 * cracks across. It joins itself on every side, as branches repeat it. Pure.
 */
import { TextureNoise } from './texture-noise';

/** Draws bark. */
export class BarkTexture {
  /**
   * How light the bark is at a point.
   * @param u Round the trunk, one tile from 0 to 1.
   * @param v Up the trunk, one tile from 0 to 1.
   * @param seed The prop's seed.
   * @returns 0 (deep in a furrow) to 1 (on a ridge).
   */
  static shade(u: number, v: number, seed: number): number {
    // The furrows wander sideways as they go up.
    const bend = (TextureNoise.fbmGrid(u, v, 3, 4, 2, seed + 3) - 0.5) * 0.16;
    const furrow = Math.abs(TextureNoise.grid(u + bend, v, 9, 3, seed + 5) - 0.5) * 2;
    const ridge = Math.min(furrow * 2.6, 1);
    const grain = TextureNoise.fbmGrid(u + bend, v, 14, 5, 3, seed);
    const crack = Math.max(0, 1 - Math.abs(TextureNoise.grid(u, v + bend, 7, 12, seed + 9) - 0.5) * 14);
    return Math.min(Math.max(ridge * (0.45 + grain * 0.75) - crack * 0.22 * ridge, 0), 1);
  }
}
