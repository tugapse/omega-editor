/**
 * The skeleton of a tree: the recipe's functions run in order, trunk first.
 * Each branch function grows branches on every branch the function before
 * made; a leaf function puts leaves on them. Always grown at full detail, so
 * every level of detail is the same tree (coarser levels skip points). Pure.
 */
import { TreeBranchNode, TreeLeafNode, TreeRecipe, TreeTrunkNode } from '../../prop-types';
import { V3 } from './tree-math';
import { TreeRandom } from './tree-random';
import { TreeCurves } from './tree-curves';
import { Vec } from './vec';

/** Segments per tree height of length: the trunk, and branches (they are thinner, so fewer show). */
const TRUNK_SEGMENTS = 24;
const BRANCH_SEGMENTS_PER_HEIGHT = 14;
const MAX_BRANCHES = 4000;
const MAX_LEAVES = 6000;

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

/** Grows a tree's skeleton: its trunk, branches and leaves. */
export class TreeGrower {
  /**
   * Grows a tree.
   * @param recipe The recipe.
   * @param seed The seed of this variant.
   * @returns Its branches and leaves.
   */
  static grow(recipe: TreeRecipe, seed: number): TreeSkeleton {
    const rnd = TreeRandom.seeded(seed);
    const trunkNode = recipe.nodes[0]?.kind === 'trunk' ? recipe.nodes[0] : null;
    if (!trunkNode) return { branches: [], leaves: [] };
    const trunk = TreeGrower.trunk(trunkNode, rnd);
    const branches = [trunk];
    const leaves: TreeLeaf[] = [];
    let current = [trunk];
    for (const node of recipe.nodes.slice(1)) {
      if (node.kind === 'branch') {
        const grown = TreeGrower.branches(node, current, rnd, MAX_BRANCHES - branches.length);
        branches.push(...grown);
        current = grown;
      } else if (node.kind === 'leaf') {
        leaves.push(...TreeGrower.leaves(node, current, rnd, MAX_LEAVES - leaves.length));
      }
      if (!current.length) break;
    }
    return { branches, leaves };
  }

  /** The point, radius, wind and direction of a branch at t (0 foot, 1 tip). */
  static branchAt(b: TreeBranch, t: number): { at: V3; radius: number; wind: number; along: V3 } {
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

  private static trunk(node: TreeTrunkNode, rnd: () => number): TreeBranch {
    const segments = TRUNK_SEGMENTS;
    const step = 1 / segments;
    const points: V3[] = [];
    const radii: number[] = [];
    const wind: number[] = [];
    const amount: number[] = [];
    let p: V3 = [0, 0, 0];
    let dir: V3 = [0, 1, 0];
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      points.push(p);
      radii.push(node.radius * TreeCurves.at(node.radiusCurve, t));
      wind.push(0.12 * t * t);
      const k = node.rootHeight > 0 ? Math.max(0, 1 - t / node.rootHeight) : 0;
      amount.push(node.flare * k * k);
      dir = Vec.normalize(Vec.add(dir, Vec.scale(TreeGrower.jitter(rnd), node.randomness * 0.35)));
      dir = Vec.normalize(Vec.lerp(dir, [0, 1, 0], node.upAttraction * 0.35));
      p = Vec.add(p, Vec.scale(dir, step));
    }
    return {
      points, radii, wind, phase: rnd(), length: 1, level: 0,
      flare: { amount, count: Math.max(0, Math.round(node.flareCount)), turn: rnd() * Math.PI * 2 },
    };
  }

  private static branches(node: TreeBranchNode, parents: TreeBranch[], rnd: () => number, room: number): TreeBranch[] {
    const out: TreeBranch[] = [];
    const longest = Math.max(...parents.map((p) => p.length), 1e-6);
    const spin = (node.spin * Math.PI) / 180;
    const angle = (node.angle * Math.PI) / 180;
    const from = Math.min(node.start, node.end), to = Math.max(node.start, node.end);
    for (const parent of parents) {
      // Shorter parents carry fewer branches.
      const count = Math.round(node.count * (parent.level === 0 ? 1 : parent.length / longest));
      let turn = rnd() * Math.PI * 2;
      for (let i = 0; i < count && out.length < room; i++) {
        const t = from + (to - from) * Math.min(Math.max((i + 0.5 + (rnd() - 0.5) * 0.7) / count, 0), 1);
        turn += spin + (rnd() - 0.5) * 0.4;
        const base = TreeGrower.branchAt(parent, t);
        const [u, v] = Vec.basis(base.along);
        const side = Vec.add(Vec.scale(u, Math.cos(turn)), Vec.scale(v, Math.sin(turn)));
        const tilt = angle * (0.85 + rnd() * 0.3);
        let dir = Vec.normalize(Vec.add(Vec.scale(base.along, Math.cos(tilt)), Vec.scale(side, Math.sin(tilt))));
        const place = to > from ? (t - from) / (to - from) : 0;
        const length = node.length * parent.length * TreeCurves.at(node.lengthCurve, place) * (0.85 + rnd() * 0.3);
        const radius = Math.min(base.radius * node.radius, base.radius * 0.95);
        if (length < 0.004 || radius < 0.0003) continue;
        const segments = Math.max(2, Math.round(length * BRANCH_SEGMENTS_PER_HEIGHT));
        const step = length / segments;
        const points: V3[] = [];
        const radii: number[] = [];
        const wind: number[] = [];
        let p = base.at;
        for (let k = 0; k <= segments; k++) {
          const s = k / segments;
          points.push(p);
          radii.push(radius * (1 - 0.82 * s));
          wind.push(base.wind + (0.25 + 0.2 * parent.level) * s * Math.min(1, length * 3));
          dir = Vec.normalize(Vec.add(dir, Vec.scale(TreeGrower.jitter(rnd), node.randomness * 0.3)));
          dir = Vec.normalize(Vec.add(dir, [0, -node.gravity * 0.25, 0]));
          // Gravity bends it, but never back into the ground's direction completely.
          if (dir[1] < -0.95) dir = Vec.normalize(Vec.rotate(dir, u, 0.2));
          p = Vec.add(p, Vec.scale(dir, step));
        }
        out.push({ points, radii, wind, phase: parent.level === 0 ? rnd() : parent.phase + (rnd() - 0.5) * 0.2, length, level: parent.level + 1 });
      }
    }
    return out;
  }

  private static leaves(node: TreeLeafNode, parents: TreeBranch[], rnd: () => number, room: number): TreeLeaf[] {
    const out: TreeLeaf[] = [];
    const longest = Math.max(...parents.map((p) => p.length), 1e-6);
    for (const parent of parents) {
      const count = Math.max(1, Math.round(node.count * (parent.level === 0 ? 1 : parent.length / longest)));
      for (let i = 0; i < count && out.length < room; i++) {
        const t = node.start + (1 - node.start) * Math.min((i + rnd()) / count, 1);
        const base = TreeGrower.branchAt(parent, t);
        const size = node.size * (0.75 + rnd() * 0.5);
        out.push({
          at: Vec.add(base.at, Vec.scale(TreeGrower.jitter(rnd), size * 0.25)),
          along: base.along,
          size,
          wind: base.wind + 0.12,
          phase: parent.phase + rnd() * 0.15,
          rank: rnd(),
          turn: rnd() * Math.PI * 2,
        });
      }
    }
    return out;
  }

  private static jitter(rnd: () => number): V3 {
    return [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1];
  }
}

