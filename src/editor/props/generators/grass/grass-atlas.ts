/** Where things are in the texture of a grass: blades side by side, each of its own tone, and what grows on the stems. */
import { GrassRecipe } from '../../prop-types';

/** Blades side by side in the texture; the last one is dry. */
export const BLADE_COLUMNS = 4;
export const DRY_COLUMN = BLADE_COLUMNS - 1;
/** Left alone at the sides of a blade and around a head, so that smaller versions of the texture do not mix them. */
const MARGIN = 0.12, HEAD_MARGIN = 0.02;

export type AtlasRect = [number, number, number, number];

export class GrassAtlas {
  static hasHeads(recipe: GrassRecipe): boolean {
    return recipe.heads.kind !== 'none' && recipe.heads.count > 0;
  }

  /** Left, top, right and bottom of the blades, from their foot (top) to their tip. */
  static blades(recipe: GrassRecipe): AtlasRect {
    return [0, 0, GrassAtlas.hasHeads(recipe) ? 0.5 : 1, 1];
  }

  /** Those of a head. */
  static readonly head: AtlasRect = [0.5, 0, 1, 1];

  /**
   * The u of a place across a blade.
   * @param across 0 at one side to 1 at the other.
   * @param whole One image covers the prop: no columns.
   */
  static bladeU(recipe: GrassRecipe, column: number, across: number, whole = false): number {
    const inside = MARGIN + across * (1 - 2 * MARGIN);
    return whole ? inside : ((column + inside) / BLADE_COLUMNS) * GrassAtlas.blades(recipe)[2];
  }

  /** The uv of a place on a head, each from 0 to 1. */
  static headUv(x: number, y: number, whole = false): [number, number] {
    const [left, top, right, bottom] = whole ? [0, 0, 1, 1] : GrassAtlas.head, inside = (t: number) => HEAD_MARGIN + t * (1 - 2 * HEAD_MARGIN);
    return [left + inside(x) * (right - left), top + inside(y) * (bottom - top)];
  }
}
