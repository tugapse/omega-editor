/**
 * Leaves as sprays: at each place a few cards that grow out of the twig, face
 * the light and hang a little towards their ends. Pure.
 */
import { V3 } from './tree-math';
import { TreeLeaf } from './tree-skeleton';
import { Vec } from './vec';

/** A vertex of a spray. */
export interface SprayVertex {
  at: V3;
  /** The card's own normal there. */
  normal: V3;
  /** Across the texture, 0 to 1. */
  across: number;
  /** Up the texture from the twig, 0 to 1. */
  up: number;
}

/** A card: rows of two vertices, from the twig out. */
export type SprayCard = SprayVertex[];

/** Makes the cards of sprays. */
export class LeafSprays {
  /**
   * The cards of one spray.
   * @param leaf Where it grows.
   * @param size A card's side.
   * @param outward The direction out of the crown there.
   * @param cards How many.
   * @param rows Rows of vertices in each, 2 or more: how smoothly it bends.
   * @param standing Every second one stands on its edge: few cards that all lie flat are hardly seen from the side.
   */
  static cards(leaf: TreeLeaf, size: number, outward: V3, cards: number, rows: number, standing = false): SprayCard[] {
    const [a, b] = Vec.basis(leaf.along);
    return Array.from({ length: cards }, (_, k) => {
      const turn = leaf.turn + (k / cards) * Math.PI * 2;
      const side = Vec.add(Vec.scale(a, Math.cos(turn)), Vec.scale(b, Math.sin(turn)));
      // On with the twig, to a side of it, and out of the crown.
      const grow = Vec.normalize(Vec.add(Vec.add(Vec.scale(leaf.along, 0.75), Vec.scale(side, 0.75)), Vec.scale(outward, 0.45)));
      const light = standing && k % 2 ? Vec.cross(grow, [0, 1, 0]) : Vec.add(Vec.add([0, 0.75, 0], Vec.scale(outward, 0.5)), Vec.scale(side, k % 2 ? 0.7 : -0.7));
      let across = Vec.cross(grow, light);
      if (Vec.magnitude(across) < 1e-3) across = a;
      return LeafSprays.card(leaf.at, grow, Vec.normalize(across), size, rows);
    });
  }

  private static card(from: V3, grow: V3, across: V3, size: number, rows: number): SprayCard {
    const out: SprayCard = [];
    let at = Vec.sub(from, Vec.scale(grow, size * 0.08)), dir = grow;
    for (let r = 0; r < rows; r++) {
      const up = r / (rows - 1);
      if (r > 0) {
        dir = Vec.normalize(Vec.add(dir, [0, -0.75 / (rows - 1), 0]));
        at = Vec.add(at, Vec.scale(dir, size / (rows - 1)));
      }
      const normal = Vec.normalize(Vec.cross(across, dir));
      for (const x of [0, 1]) out.push({ at: Vec.add(at, Vec.scale(across, (x - 0.5) * size)), normal, across: x, up });
    }
    return out;
  }
}
