/**
 * Noise for generated prop textures: value noise that tiles (it wraps at the
 * texture's edge), so textures repeat without seams. Pure.
 */

/** An integer hash to 0…1. */
export function hash2(x: number, y: number, seed: number): number {
  let h = (x * 374761393 + y * 668265263 + seed * 982451653) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}

const smooth = (t: number): number => t * t * (3 - 2 * t);

/**
 * Value noise at (u, v) in 0…1, repeating every `period` cells.
 * @returns 0…1.
 */
export function tileNoise(u: number, v: number, period: number, seed: number): number {
  const x = u * period, y = v * period;
  const x0 = Math.floor(x), y0 = Math.floor(y);
  const fx = smooth(x - x0), fy = smooth(y - y0);
  const w = (i: number): number => ((i % period) + period) % period;
  const a = hash2(w(x0), w(y0), seed), b = hash2(w(x0 + 1), w(y0), seed);
  const c = hash2(w(x0), w(y0 + 1), seed), d = hash2(w(x0 + 1), w(y0 + 1), seed);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

/**
 * Fractal tiling noise: octaves of tileNoise, each twice the cells.
 * @returns 0…1.
 */
export function tileFbm(u: number, v: number, period: number, octaves: number, seed: number): number {
  let sum = 0, amp = 0.5, total = 0, p = period;
  for (let o = 0; o < octaves; o++) {
    sum += tileNoise(u, v, p, seed + o * 31) * amp;
    total += amp;
    amp *= 0.5;
    p *= 2;
  }
  return sum / total;
}

/** "#rrggbb" to 0…255 channels; bad input is grey. */
export function parseHex(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return [128, 128, 128];
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Pixels of a generated texture, RGBA. */
export interface TexturePixels {
  pixels: Uint8ClampedArray;
  width: number;
  height: number;
}
