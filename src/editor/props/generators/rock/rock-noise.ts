/** Noise in space, for the shape of a rock and the look of its stone. Always the same for the same place and seed. */

/** What `cells` found: how far the place is from the border of its cell, and that cell's own number, both 0 to 1. */
export interface RockCell {
  edge: number;
  id: number;
}

const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

export class RockNoise {
  /** 0 to 1, from three whole numbers. */
  static hash(x: number, y: number, z: number, seed: number): number {
    let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683) + Math.imul(seed, 982451653)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h = Math.imul(h ^ (h >>> 16), 1103515245);
    return ((h ^ (h >>> 15)) >>> 0) / 4294967295;
  }

  /** Smooth noise with features 1 apart, -1 to 1. */
  static value(x: number, y: number, z: number, seed: number): number {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = smooth(x - i), v = smooth(y - j), w = smooth(z - k), { hash } = RockNoise;
    const a = hash(i, j, k, seed), b = hash(i + 1, j, k, seed), c = hash(i, j + 1, k, seed), d = hash(i + 1, j + 1, k, seed);
    const e = hash(i, j, k + 1, seed), f = hash(i + 1, j, k + 1, seed), g = hash(i, j + 1, k + 1, seed), h = hash(i + 1, j + 1, k + 1, seed);
    const near = a + (b - a) * u + (c - a + (a - b - c + d) * u) * v, far = e + (f - e) * u + (g - e + (e - f - g + h) * u) * v;
    return (near + (far - near) * w) * 2 - 1;
  }

  /** `value` with finer and finer detail over it, about -1 to 1. Each octave is turned, so their grids do not line up. */
  static fractal(x: number, y: number, z: number, octaves: number, seed: number): number {
    let sum = 0, amount = 0.5, total = 0;
    for (let o = 0; o < octaves; o++) {
      sum += RockNoise.value(x, y, z, seed + o * 17) * amount;
      total += amount;
      amount *= 0.5;
      const nx = 1.6 * x + 1.2 * z + 3.1;
      z = 1.6 * z - 1.2 * x + 7.7;
      x = nx;
      y = y * 2 + 0.6 * nx * 0.2;
    }
    return sum / total;
  }

  /** Uneven cells 1 across, as broken stone is. Writes into `out`. */
  static cells(x: number, y: number, z: number, seed: number, out: RockCell): RockCell {
    const i0 = Math.floor(x), j0 = Math.floor(y), k0 = Math.floor(z), { hash } = RockNoise;
    let near = Infinity, next = Infinity, id = 0;
    for (let k = k0 - 1; k <= k0 + 1; k++) {
      for (let j = j0 - 1; j <= j0 + 1; j++) {
        for (let i = i0 - 1; i <= i0 + 1; i++) {
          const h = hash(i, j, k, seed), dx = i + 0.1 + 0.8 * h - x, dy = j + 0.1 + 0.8 * ((h * 57.31) % 1) - y, dz = k + 0.1 + 0.8 * ((h * 941.7) % 1) - z;
          const d = dx * dx + dy * dy + dz * dz;
          if (d < near) { next = near; near = d; id = (h * 7919.3) % 1; } else if (d < next) next = d;
        }
      }
    }
    out.edge = Math.sqrt(next) - Math.sqrt(near);
    out.id = id;
    return out;
  }
}
