/**
 * The colour and the relief of rocks, worked out in space at each texel of
 * their charts (rock-box.ts): the cracks, the layers and the moss are where
 * the shape has them, and nothing shows where two charts meet.
 */
import { FACES, RockBox } from '../../generators/rock/rock-box';
import { RockRecipe } from '../../prop-types';
import { TexturePixels } from '../texture-noise';
import { ChartRequest, RockChart, RockCharts } from './rock-chart';
import { RockWorkers } from './rock-workers';

/** Largest side of the texture (px). */
const LARGEST = 2048;

export interface RockTextures {
  albedo: TexturePixels;
  relief: TexturePixels;
}

/** The textures of the rocks grown from `seeds`, each in a place `size` texels wide; with `only`, just that one is drawn. */
export interface RockTextureRequest {
  recipe: RockRecipe;
  seeds: readonly number[];
  size: number;
  only?: number;
}

export class RockTexture {
  private static last: { key: string; made: RockTextures } | null = null;

  /** Draws them, or gives the last ones again when they are the same. */
  static draw(request: RockTextureRequest): RockTextures {
    const key = JSON.stringify(request), { last } = RockTexture;
    return last?.key === key ? last.made : RockTexture.keep(key, request, RockTexture.charts(request).map(RockCharts.draw));
  }

  /** Draws them beside the page: `draw` then has them ready. */
  static async prepare(request: RockTextureRequest): Promise<void> {
    const key = JSON.stringify(request);
    if (RockTexture.last?.key !== key) RockTexture.keep(key, request, await RockWorkers.draw(RockTexture.charts(request)));
  }

  private static size({ seeds, size }: RockTextureRequest): [number, number] {
    const [across, up] = RockBox.grid(seeds.length), side = Math.min(size, LARGEST / Math.max(across, up));
    return [side * across, side * up];
  }

  private static charts(request: RockTextureRequest): ChartRequest[] {
    const { recipe, seeds, only } = request, [width, height] = RockTexture.size(request);
    return seeds.flatMap((seed, rock) => (only !== undefined && rock !== only ? [] : Array.from({ length: FACES }, (_, face) => ({ recipe, seed, rock, rocks: seeds.length, face, width, height }))));
  }

  private static keep(key: string, request: RockTextureRequest, charts: RockChart[]): RockTextures {
    const [width, height] = RockTexture.size(request), albedo = RockTexture.blank(width, height, [128, 128, 128]), relief = RockTexture.blank(width, height, [128, 128, 255]);
    for (const c of charts) {
      for (let j = 0; j < c.height; j++) {
        const to = ((c.y + j) * width + c.x) * 4, from = j * c.width * 4;
        albedo.pixels.set(c.albedo.subarray(from, from + c.width * 4), to);
        relief.pixels.set(c.relief.subarray(from, from + c.width * 4), to);
      }
    }
    const made = { albedo, relief };
    RockTexture.last = { key, made };
    return made;
  }

  private static blank(width: number, height: number, [r, g, b]: number[]) {
    const pixels = new Uint8ClampedArray(width * height * 4);
    new Uint32Array(pixels.buffer).fill(((255 << 24) | (b << 16) | (g << 8) | r) >>> 0);
    return { pixels, width, height };
  }
}
