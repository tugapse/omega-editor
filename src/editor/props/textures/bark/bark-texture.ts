/**
 * The generated bark as a tile: its relief and its shade at every texel. The
 * last one of each size is kept, as changing a colour asks for the same. Pure.
 */
import { BARK_GUTTER } from '../../generators/tree/bark-uvs';
import { BarkKind } from '../../prop-types';
import { BARK_PATTERNS } from './bark-patterns';

/** A tile of bark, a value per texel, 0 to 1. */
export interface BarkTile {
  heights: Float32Array;
  /** From the grooves' colour (0) to the bark's (1). */
  lights: Float32Array;
}

const last = new Map<number, { key: string; tile: BarkTile }>();

/** Draws bark. */
export class BarkTexture {
  /**
   * A tile of bark.
   * @param kind What bark.
   * @param seed The prop's seed.
   * @param size The tile's side, in texels.
   */
  static tile(kind: BarkKind, seed: number, size: number): BarkTile {
    const key = `${kind}:${seed}`, kept = last.get(size);
    if (kept?.key === key) return kept.tile;
    const tile: BarkTile = { heights: new Float32Array(size * size), lights: new Float32Array(size * size) };
    const pattern = BARK_PATTERNS[kind];
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const { height, light } = pattern(BarkTexture.around(x, size), y / size, seed), i = y * size + x;
        tile.heights[i] = height;
        tile.lights[i] = light;
      }
    }
    last.set(size, { key, tile });
    return tile;
  }

  /** Round the trunk, for a texel: the gutters at the tile's sides go on with the other side (the noise repeats). */
  private static around(x: number, size: number): number {
    return (x / size - BARK_GUTTER) / (1 - 2 * BARK_GUTTER);
  }
}
