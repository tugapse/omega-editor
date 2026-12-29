/**
 * The generated bark: tall plates with deep furrows between them, fine cracks
 * and grain, and its relief as a normal map. It joins itself on every side, as
 * branches repeat it. Pure.
 */
import { TextureNoise } from './texture-noise';

/** Draws bark. */
export class BarkTexture {
  /**
   * How high the bark is at a point; the light and dark follow it.
   * @param u Round the trunk, one tile from 0 to 1.
   * @param v Up the trunk, one tile from 0 to 1.
   * @param seed The prop's seed.
   * @returns 0 (deep in a furrow) to 1 (on a plate).
   */
  static shade(u: number, v: number, seed: number): number {
    // The furrows wander sideways as they go up, and fray.
    const bend = (TextureNoise.fbmGrid(u, v, 4, 5, 4, seed + 3) - 0.5) * 0.2;
    const slide = (TextureNoise.fbmGrid(u, v, 5, 4, 3, seed + 4) - 0.5) * 0.22;
    const plate = TextureNoise.cells(u + bend, v + slide, 7, 3, seed + 5);
    const small = TextureNoise.cells(u + bend * 1.4, v + slide, 15, 8, seed + 6);
    const furrow = BarkTexture.ramp(plate.edge / 0.34), crack = BarkTexture.ramp(small.edge / 0.2);
    const grain = TextureNoise.fbmGrid(u + bend, v, 26, 7, 4, seed);
    const height = furrow * (0.55 + 0.2 * plate.id) + furrow * crack * 0.14 + (grain - 0.5) * (0.25 + 0.3 * furrow) + 0.06;
    return Math.min(Math.max(height, 0), 1);
  }

  private static ramp(x: number): number {
    const t = Math.min(Math.max(x, 0), 1);
    return t * t * (3 - 2 * t);
  }
}
