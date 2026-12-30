/**
 * Leaves as fronds, a palm's: long and narrow, folded along the middle, each
 * arching out from the top of the trunk; the young ones stand, the old ones
 * hang. Pure.
 */
import { SprayCard } from './leaf-sprays';
import { V3 } from './tree-math';
import { TreeLeaf } from './tree-skeleton';
import { Vec } from './vec';

/** Width over length. */
const NARROW = 0.42;
/** How far the middle lies under the edges, over the width. */
const FOLD = 0.16;
/** The turn from one frond to the next: the golden angle. */
const TURN = 2.39996;
/** The step in age between them, unlike the turn's, or all the young ones would be on one side. */
const AGE = 0.754878;

/** Makes fronds. */
export class LeafFronds {
  /**
   * The two halves of a frond, left and right of its middle.
   * @param leaf Where it grows.
   * @param index Which one of the tree's: they go round in order.
   * @param length Its length.
   * @param rows Rows of vertices along it, 2 or more: how smoothly it arches.
   */
  static halves(leaf: TreeLeaf, index: number, length: number, rows: number): SprayCard[] {
    const turn = index * TURN, out: V3 = [Math.cos(turn), 0, Math.sin(turn)], across: V3 = [-out[2], 0, out[0]];
    // From nearly upright to under the level, evenly over the crown.
    const age = (index * AGE) % 1, steps = Math.max(2, rows);
    let climb = 1.25 - age * 1.55;
    const bend = (1.15 + 0.35 * age) / (steps - 1);
    const left: SprayCard = [], right: SprayCard = [];
    let at = leaf.at;
    for (let r = 0; r < steps; r++) {
      const dir = Vec.add(Vec.scale(out, Math.cos(climb)), [0, Math.sin(climb), 0]);
      const up = r / (steps - 1), normal = Vec.normalize(Vec.cross(across, dir));
      const facing = normal[1] < 0 ? Vec.scale(normal, -1) : normal;
      const row = (x: number): V3 => Vec.add(Vec.add(at, Vec.scale(across, (x - 0.5) * length * NARROW)), Vec.scale(facing, (Math.abs(x - 0.5) * 2 - 0.5) * length * NARROW * FOLD));
      for (const x of [0, 0.5]) left.push({ at: row(x), normal: facing, across: x, up });
      for (const x of [0.5, 1]) right.push({ at: row(x), normal: facing, across: x, up });
      at = Vec.add(at, Vec.scale(dir, length / (steps - 1)));
      // It hangs more towards its end.
      climb = Math.max(climb - bend * (0.6 + 0.8 * up), -1.5);
    }
    return [left, right];
  }
}
