import { BiomeOptions, BiomeOverride, MAX_BIOMES, ReliefArea, Biomes, TerrainRelief, Heightmaps } from 'omega-game-engine';
import { BIOME_COLORS } from './biome-editor';
import { ReliefSettings } from './relief-options';

/**
 * Represents the output data structure for a relief preview image.
 * @interface ReliefPreview
 */
export interface ReliefPreview { rgba: Uint8ClampedArray; size: number; min: number; max: number }

/**
 * Where the generator acts, for a preview of what it would make: the relief
 * blended into the ground there is by the weight.
 * @interface ReliefBlend
 */
export interface ReliefBlend {
  /** The weight (0 to 1) at a point of terrain space. */
  weight: (x: number, z: number) => number;
  /** The ground's height there now (undefined off the chunks). */
  current: (x: number, z: number) => number | undefined;
}

/** Draws shaded pictures of a relief from above. */
export class ReliefPreviewRenderer {
  /**
   * Generates a visual preview of the terrain relief.
   * This function produces a size × size image tinted by height (or biomes) and shaded from the north-west.
   *
   * @param {ReliefSettings} settings - The parameters defining the terrain shape.
   * @param {ReliefArea} area - The geographical area over which to generate the relief.
   * @param {number} [size=112] - The resolution (width/height) of the output preview image.
   * @param {BiomeOptions | null} [biomes=null] - Optional biome data to tint the relief with.
   * @param {BiomeOverride[]} [overrides=[]] - Optional overrides for biome placement.
   * @param {boolean} [flat=false] - If true, only biome colors are used, ignoring height shading.
   * @param {ReliefBlend | null} [blend=null] - Where the generator acts: the preview shows the relief blended into the ground.
   * @returns {ReliefPreview} The generated preview data.
   */
  static relief(settings: ReliefSettings, area: ReliefArea, size = 112, biomes: BiomeOptions | null = null, overrides: BiomeOverride[] = [], flat = false, blend: ReliefBlend | null = null): ReliefPreview {
    const f = TerrainRelief.field({ ...settings, biomes }, area, null, overrides);
    const height = blend
      ? (x: number, z: number): number => {
          const w = blend.weight(x, z), now = blend.current(x, z);
          if (now === undefined || w >= 1) return f.height(x, z);
          return w <= 0 ? now : now + (f.height(x, z) - now) * w;
        }
      : f.height;
    const field = Heightmaps.sample(height, area, size);
    // With biomes each point is tinted by theirs.
    const w = new Float32Array(MAX_BIOMES);
    const colors = biomes?.biomes.map((b, k) => (b.color ?? BIOME_COLORS[k % BIOME_COLORS.length]).map((v) => v * 255)) ?? [];
    const tint = f.biomes && colors.length
      ? (i: number, j: number): number[] => {
          f.biomes!(area.x0 + (area.x1 - area.x0) * i / (size - 1), area.z0 + (area.z1 - area.z0) * j / (size - 1), w);
          const out = [0, 0, 0];
          colors.forEach((c, k) => { for (let q = 0; q < 3; q++) out[q] += c[q] * w[k]; });
          return out;
        }
      : null;
    return ReliefPreviewRenderer.shade(field, area, size, tint, flat);
  }

  /**
   * A shaded picture of any height function over an area (no biome tint).
   * @param height Height at world (x, z).
   * @param area The area.
   * @param size Side of the picture, in pixels.
   * @returns The picture and the height range.
   */
  static heights(height: (x: number, z: number) => number, area: ReliefArea, size = 112): ReliefPreview {
    return ReliefPreviewRenderer.shade(Heightmaps.sample(height, area, size), area, size, null, false);
  }

  /**
   * Generates a horizontal bar visualization showing the distribution of biomes across the height range.
   *
   * @param {BiomeOptions} biomes - The biome configuration to visualize.
   * @param {number} width - The width of the output bar (number of pixels/samples).
   * @returns {Uint8ClampedArray} An RGBA array representing the biome bar.
   */
  static biomeBar(biomes: BiomeOptions, width: number): Uint8ClampedArray {
    const colors = biomes.biomes.map((b, k) => (b.color ?? BIOME_COLORS[k % BIOME_COLORS.length]).map((v) => v * 255));
    const w = new Float32Array(MAX_BIOMES);
    const out = new Uint8ClampedArray(width * 4);
    for (let i = 0; i < width; i++) {
      Biomes.weightsFromBase(biomes, (i + 0.5) / width, w);
      const c = [0, 0, 0];
      colors.forEach((col, k) => { for (let q = 0; q < 3; q++) c[q] += col[q] * w[k]; });
      out.set([c[0], c[1], c[2], 255], i * 4);
    }
    return out;
  }

  /** Colours sampled heights by height and shades them by slope; `tint` replaces the colour. */
  private static shade(
    field: { heights: Float32Array | number[]; min: number; max: number },
    area: ReliefArea, size: number, tint: ((i: number, j: number) => number[]) | null, flat: boolean,
  ): ReliefPreview {
    const { heights, min, max } = field;
    const range = Math.max(max - min, 1e-3);
    const cell = Math.max((area.x1 - area.x0) / (size - 1), 1e-3);
    const rgba = new Uint8ClampedArray(size * size * 4);
    const at = (i: number, j: number) => heights[Math.min(Math.max(j, 0), size - 1) * size + Math.min(Math.max(i, 0), size - 1)];
    for (let j = 0; j < size; j++) {
      for (let i = 0; i < size; i++) {
        const h = at(i, j), t = (h - min) / range;
        // Light from the north-west, slopes as steep as they are in metres.
        const dx = (at(i + 1, j) - at(i - 1, j)) / (2 * cell), dz = (at(i, j + 1) - at(i, j - 1)) / (2 * cell);
        const shade = flat && tint ? 1 : Math.min(Math.max(0.75 + (-dx - dz) * 0.6, 0.35), 1.25);
        const [r, g, b] = tint ? tint(i, j) : t < 0.45 ? ReliefPreviewRenderer.mix([62, 104, 48], [118, 132, 70], t / 0.45)
          : t < 0.75 ? ReliefPreviewRenderer.mix([118, 132, 70], [124, 106, 84], (t - 0.45) / 0.3)
          : t < 0.9 ? ReliefPreviewRenderer.mix([124, 106, 84], [140, 138, 134], (t - 0.75) / 0.15)
          : ReliefPreviewRenderer.mix([140, 138, 134], [236, 240, 246], (t - 0.9) / 0.1);
        const k = (j * size + i) * 4;
        rgba[k] = r * shade; rgba[k + 1] = g * shade; rgba[k + 2] = b * shade; rgba[k + 3] = 255;
      }
    }
    return { rgba, size, min, max };
  }

  /**
   * Linearly interpolates between two color arrays (a and b) based on a factor t.
   * @param {number[]} a - The starting color array.
   * @param {number[]} b - The ending color array.
   * @param {number} t - The interpolation factor (0 to 1).
   * @returns {number[]} The resulting interpolated color array.
   */
  private static mix(a: number[], b: number[], t: number): number[] {
    return a.map((v, k) => v + (b[k] - v) * t);
  }
}
