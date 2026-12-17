/** Noise that tiles, for generated textures. */
export class TextureNoise {
  /** An integer hash to 0…1. */
  static hash(x: number, y: number, seed: number): number {
    let h = (x * 374761393 + y * 668265263 + seed * 982451653) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967295;
  }

  /**
   * Value noise at (u, v) in 0…1, repeating every `period` cells.
   * @returns 0…1.
   */
  static tile(u: number, v: number, period: number, seed: number): number {
    const x = u * period, y = v * period;
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const fx = TextureNoise.smooth(x - x0), fy = TextureNoise.smooth(y - y0);
    const w = (i: number): number => ((i % period) + period) % period;
    const a = TextureNoise.hash(w(x0), w(y0), seed), b = TextureNoise.hash(w(x0 + 1), w(y0), seed);
    const c = TextureNoise.hash(w(x0), w(y0 + 1), seed), d = TextureNoise.hash(w(x0 + 1), w(y0 + 1), seed);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }

  /**
   * Fractal tiling noise: octaves of TextureNoise.tile, each twice the cells.
   * @returns 0…1.
   */
  static fbm(u: number, v: number, period: number, octaves: number, seed: number): number {
    let sum = 0, amp = 0.5, total = 0, p = period;
    for (let o = 0; o < octaves; o++) {
      sum += TextureNoise.tile(u, v, p, seed + o * 31) * amp;
      total += amp;
      amp *= 0.5;
      p *= 2;
    }
    return sum / total;
  }

  private static smooth(t: number): number {
    return t * t * (3 - 2 * t);
  }
}

/** Pixels of a generated texture, RGBA. */
export interface TexturePixels {
  pixels: Uint8ClampedArray;
  width: number;
  height: number;
}
