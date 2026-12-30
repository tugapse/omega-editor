/**
 * The skin of a rock: a box without its bottom, whose five faces are the
 * charts of the texture. Every place on the skin is a face and (u, v) on it,
 * so the shape and the texture are worked out from the same places, and a
 * place just past the edge of a face is one on the next.
 */
import { RockRecipe } from '../../prop-types';

/** Front, right, back, left and top. */
export const FACES = 5;
export const TOP = 4;

/** Left, top, right, bottom in the texture, 0 to 1. */
export type RockRect = [number, number, number, number];

/** Left alone around each chart, over the side of a rock's place: smaller versions of the texture mix neighbours. */
export const GUTTER = 4 / 1024;

export class RockBox {
  /**
   * A place on the box: x and z from -1 to 1, y from `-under` (the ground) to 1.
   * @param u Across the face, 0 to 1; a little more or less is on the face beside it.
   * @param v Up the face.
   */
  static point(face: number, u: number, v: number, under: number, out: Float64Array): void {
    let a = 2 * u - 1;
    if (face === TOP) {
      let c = 1 - 2 * v, y = 1;
      if (Math.abs(a) > 1) { y -= Math.abs(a) - 1; a = Math.sign(a); }
      if (Math.abs(c) > 1) { y -= Math.abs(c) - 1; c = Math.sign(c); }
      out[0] = a; out[1] = y; out[2] = c;
      return;
    }
    let y = -under + (1 + under) * v, deep = 1;
    if (y > 1) { deep -= y - 1; y = 1; }
    if (Math.abs(a) > 1) { deep -= Math.abs(a) - 1; a = Math.sign(a); }
    out[1] = y;
    if (face === 0) { out[0] = a; out[2] = deep; } else if (face === 1) { out[0] = deep; out[2] = -a; } else if (face === 2) { out[0] = -a; out[2] = -deep; } else { out[0] = -deep; out[2] = a; }
  }

  /** How many rocks lie across the texture, and how many up it. */
  static grid(rocks: number): [number, number] {
    return rocks <= 1 ? [1, 1] : rocks === 2 ? [2, 1] : rocks <= 4 ? [2, 2] : [4, 2];
  }

  /** Where a face of a rock is in the texture, without its gutter. */
  static rect(rocks: number, rock: number, face: number, { width, height, depth }: RockRecipe): RockRect {
    const [across, up] = RockBox.grid(rocks), col = rock % across, row = Math.floor(rock / across);
    const wide = width + depth, tall = 2 * height + depth, split = width / wide, h = height / tall;
    // Front and right, back and left below them, and the top under the back.
    const [l, t, r, b] = face === TOP ? [0, 2 * h, split, 1] : [face % 2 ? split : 0, face < 2 ? 0 : h, face % 2 ? 1 : split, face < 2 ? h : 2 * h];
    return [(col + l + GUTTER) / across, (row + t + GUTTER) / up, (col + r - GUTTER) / across, (row + b - GUTTER) / up];
  }

  /** Quads across and up a face. A multiple of four (two for the coarsest), so that levels of detail keep some of the same corners. */
  static quads(face: number, detail: number, { width, height, depth }: RockRecipe): [number, number] {
    const mean = Math.cbrt(width * height * depth), n = DETAIL[Math.min(Math.max(Math.round(detail), 1), DETAIL.length) - 1];
    const least = Math.min(n, 4);
    const of = (size: number) => Math.min(Math.max(least * Math.round((n * Math.sqrt(size / mean)) / least), least), 32);
    return [of(face === TOP || face % 2 === 0 ? width : depth), of(face === TOP ? depth : height)];
  }
}

/** Quads along a face of a cube, by detail. */
const DETAIL = [2, 4, 12, 24];
