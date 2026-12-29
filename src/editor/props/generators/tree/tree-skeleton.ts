/** A grown tree before it is a mesh: its branches as lines, and where its leaves are. Pure. */
import { V3 } from './tree-math';
import { Vec } from './vec';

/** One branch (or the trunk) as a line of points with a radius at each. */
export interface TreeBranch {
  points: V3[];
  radii: number[];
  /** Wind level at each point: how far it sways. */
  wind: number[];
  /** Wind phase shared by the branch and what grows on it. */
  phase: number;
  /** Length in tree heights. */
  length: number;
  /** 0 for the trunk. */
  level: number;
  /** Roots: extra width at each point and how many lobes (trunk only). */
  flare?: { amount: number[]; count: number; turn: number };
}

/** A leaf (a card or a clump) where it grows. */
export interface TreeLeaf {
  at: V3;
  /** The direction of the branch there. */
  along: V3;
  size: number;
  wind: number;
  phase: number;
  /** 0…1, fixed per leaf: which levels of detail keep it. */
  rank: number;
  /** A turn of its own, radians. */
  turn: number;
}

export interface TreeSkeleton {
  branches: TreeBranch[];
  leaves: TreeLeaf[];
}

/** Reads branches. */
export class TreeBranches {
  /**
   * How far from the tree's axis its trunk reaches at a height, or at the
   * trunk's end when it parts lower.
   * @param tree The tree.
   * @param height The height.
   */
  static trunkReach(tree: TreeSkeleton, height: number): number {
    const trunk = tree.branches[0];
    if (!trunk) return 0;
    const i = trunk.points.findIndex((p) => p[1] >= height), k = i < 0 ? trunk.points.length - 1 : i;
    return Math.hypot(trunk.points[k][0], trunk.points[k][2]) + trunk.radii[k];
  }

  /** The point, radius, wind and direction of a branch at t (0 foot, 1 tip). */
  static at(b: TreeBranch, t: number): { at: V3; radius: number; wind: number; along: V3 } {
    const last = b.points.length - 1;
    const f = Math.min(Math.max(t, 0), 1) * last;
    const i = Math.min(Math.floor(f), last - 1);
    const k = f - i;
    const along = Vec.normalize(Vec.add(b.points[i + 1] ?? b.points[i], Vec.scale(b.points[i], -1)));
    return {
      at: Vec.lerp(b.points[i], b.points[i + 1] ?? b.points[i], k),
      radius: b.radii[i] + ((b.radii[i + 1] ?? b.radii[i]) - b.radii[i]) * k,
      wind: b.wind[i] + ((b.wind[i + 1] ?? b.wind[i]) - b.wind[i]) * k,
      along,
    };
  }
}
