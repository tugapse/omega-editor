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
    return TextureNoise.grid(u, v, period, period, seed);
  }

  /**
   * Value noise at (u, v) with cells of its own size each way, repeating every
   * `across` cells along u and every `up` cells along v.
   * @returns 0…1.
   */
  static grid(u: number, v: number, across: number, up: number, seed: number): number {
    const x = u * across, y = v * up;
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const fx = TextureNoise.smooth(x - x0), fy = TextureNoise.smooth(y - y0);
    const w = (i: number, period: number): number => ((i % period) + period) % period;
    const xa = w(x0, across), xb = w(x0 + 1, across), ya = w(y0, up), yb = w(y0 + 1, up);
    const a = TextureNoise.hash(xa, ya, seed), b = TextureNoise.hash(xb, ya, seed);
    const c = TextureNoise.hash(xa, yb, seed), d = TextureNoise.hash(xb, yb, seed);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }

  /**
   * Fractal tiling noise: octaves of TextureNoise.tile, each twice the cells.
   * @returns 0…1.
   */
  static fbm(u: number, v: number, period: number, octaves: number, seed: number): number {
    return TextureNoise.fbmGrid(u, v, period, period, octaves, seed);
  }

  /**
   * Fractal tiling noise with cells of their own size each way (see `grid`).
   * @returns 0…1.
   */
  static fbmGrid(u: number, v: number, across: number, up: number, octaves: number, seed: number): number {
    let sum = 0, amp = 0.5, total = 0, k = 1;
    for (let o = 0; o < octaves; o++) {
      sum += TextureNoise.grid(u, v, across * k, up * k, seed + o * 31) * amp;
      total += amp;
      amp *= 0.5;
      k *= 2;
    }
    return sum / total;
  }

  /**
   * Cells of uneven shape, repeating every `across` cells along u and `up` along v.
   * @returns `edge`: how far the point is from the border with the next cell (0 on it, in cells); `id`: 0…1, the cell's own.
   */
  static cells(u: number, v: number, across: number, up: number, seed: number): { edge: number; id: number } {
    const x = u * across, y = v * up, x0 = Math.floor(x), y0 = Math.floor(y);
    const wrap = (i: number, period: number): number => ((i % period) + period) % period;
    let near = Infinity, next = Infinity, id = 0;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cx = wrap(x0 + i, across), cy = wrap(y0 + j, up);
        const px = x0 + i + 0.1 + 0.8 * TextureNoise.hash(cx, cy, seed), py = y0 + j + 0.1 + 0.8 * TextureNoise.hash(cx, cy, seed + 1);
        const d = Math.hypot(px - x, py - y);
        if (d < near) {
          next = near;
          near = d;
          id = TextureNoise.hash(cx, cy, seed + 2);
        } else if (d < next) next = d;
      }
    }
    return { edge: next - near, id };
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
