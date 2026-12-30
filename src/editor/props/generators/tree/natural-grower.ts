/**
 * Grows a tree to fill a crown: the trunk may part into leaders, branches
 * reach for the crown's edge, bend slowly instead of shaking, are thicker the
 * longer they are and swell where they leave their parent. Pure.
 */
import { TreeBranchNode, TreeLeafNode, TreeRecipe, TreeTrunkNode } from '../../prop-types';
import { CrownShape } from './crown-shape';
import { TreeCurves } from './tree-curves';
import { V3 } from './tree-math';
import { TreeBranch, TreeBranches, TreeLeaf, TreeSkeleton } from './tree-skeleton';
import { Vec } from './vec';

const TRUNK_STEP = 1 / 24;
const BRANCH_STEP = 1 / 18;
const MAX_BRANCHES = 4000;
const MAX_LEAVES = 6000;
const UP: V3 = [0, 1, 0];

/** How a branch turns as it grows. */
interface Bend {
  /** How crooked it is, 0 to 1. */
  randomness: number;
  /** A steady pull. */
  pull: V3;
}

/** Grows trees that fill a crown. */
export class NaturalGrower {
  private readonly crown: CrownShape;

  private constructor(recipe: TreeRecipe, private readonly rnd: () => number) {
    this.crown = new CrownShape(recipe.crown, rnd);
  }

  /**
   * Grows a tree.
   * @param recipe The recipe: a trunk first, and a crown that is not free.
   * @param rnd The random source of this variant.
   */
  static grow(recipe: TreeRecipe, rnd: () => number): TreeSkeleton {
    return new NaturalGrower(recipe, rnd).run(recipe);
  }

  private run(recipe: TreeRecipe): TreeSkeleton {
    let current = this.stems(recipe.nodes[0] as TreeTrunkNode);
    const branches = [...current];
    const leaves: TreeLeaf[] = [];
    let first = true;
    for (const node of recipe.nodes.slice(1)) {
      if (node.kind === 'branch') {
        current = this.branches(node, current, first, MAX_BRANCHES - branches.length);
        branches.push(...current);
        first = false;
      } else if (node.kind === 'leaf') {
        leaves.push(...this.leaves(node, current, MAX_LEAVES - leaves.length));
        // The branches those grow on end in leaves too.
        const bare = branches.filter((b) => !current.includes(b) && !(b.level === 0 && b === branches[0] && branches.length > 1 && branches[1].level === 0));
        leaves.push(...this.leaves({ ...node, count: 3, start: 0.9 }, bare, MAX_LEAVES - leaves.length));
      }
      if (!current.length) break;
    }
    return { branches, leaves };
  }

  /** The trunk, and the leaders it parts into. */
  private stems(node: TreeTrunkNode): TreeBranch[] {
    const { rnd } = this;
    const parts = node.fork >= 2;
    const height = parts ? node.forkHeight : 0.97;
    const count = Math.max(2, Math.round(height / TRUNK_STEP));
    const points = this.path([0, 0, 0], UP, height, count, { randomness: node.randomness, pull: Vec.scale(UP, node.upAttraction * 0.3) }, false);
    this.crown.follow(points);
    const heights = points.map((_, i) => (i / count) * height);
    const trunk: TreeBranch = {
      points,
      radii: heights.map((t) => node.radius * TreeCurves.at(node.radiusCurve, t)),
      wind: heights.map((t) => 0.12 * t * t),
      phase: rnd(), length: height, level: 0,
      flare: {
        amount: heights.map((t) => node.flare * (node.rootHeight > 0 ? Math.max(0, 1 - t / node.rootHeight) : 0) ** 2),
        count: Math.max(0, Math.round(node.flareCount)), turn: rnd() * Math.PI * 2,
      },
    };
    if (!parts) return [trunk];
    const foot = TreeBranches.at(trunk, 0.97), turn = rnd() * Math.PI * 2;
    const [u, v] = Vec.basis(foot.along);
    // What the leaders carry together is what the trunk carried.
    const share = Math.pow(1 / node.fork, 1 / 2.4);
    const leaders: TreeBranch[] = [];
    for (let i = 0; i < node.fork; i++) {
      const a = turn + ((i + (rnd() - 0.5) * 0.5) / node.fork) * Math.PI * 2;
      const tilt = ((node.forkSpread * Math.PI) / 180) * (i === 0 ? 0.45 : 0.75 + rnd() * 0.5);
      const side = Vec.add(Vec.scale(u, Math.cos(a)), Vec.scale(v, Math.sin(a)));
      const { dir, length } = this.leader(foot.at, foot.along, side, tilt);
      if (length < 0.05) continue;
      const line = this.path(foot.at, dir, length, Math.max(3, Math.round(length / TRUNK_STEP)), { randomness: node.randomness, pull: Vec.scale(UP, node.upAttraction * 0.25) }, true);
      const radius = foot.radius * share * (i === 0 ? 1.08 : 0.85 + rnd() * 0.2);
      const radii = NaturalGrower.taper(line.length, radius, 0.85);
      // Each starts as wide as the trunk, inside the others: one joint, no seam.
      radii[0] = foot.radius;
      radii[1] = (radii[1] + foot.radius) / 2;
      leaders.push({
        points: line, radii,
        wind: line.map((_, k) => foot.wind + 0.16 * (k / (line.length - 1)) ** 2), phase: trunk.phase, length, level: 0,
      });
    }
    return [trunk, ...leaders];
  }

  /** The way a leader goes: as far to its side as asked, or less when the crown is high over it and it would pass by. */
  private leader(from: V3, along: V3, side: V3, tilt: number): { dir: V3; length: number } {
    let dir = along, length = 0;
    for (let k = 1; k > -0.05 && length < 0.05; k -= 0.2) {
      // Less to the side, and straighter up when the trunk leans.
      const on = Vec.lerp(UP, along, Math.max(k, 0));
      dir = Vec.normalize(Vec.add(Vec.scale(on, Math.cos(tilt * k)), Vec.scale(side, Math.sin(tilt * k))));
      length = this.crown.reach(from, dir);
    }
    return { dir, length };
  }

  private branches(node: TreeBranchNode, parents: TreeBranch[], first: boolean, room: number): TreeBranch[] {
    const { rnd, crown } = this;
    const out: TreeBranch[] = [];
    const longest = Math.max(...parents.map((p) => p.length), 1e-6);
    const spin = (node.spin * Math.PI) / 180, angle = (node.angle * Math.PI) / 180;
    const from = Math.min(node.start, node.end), to = Math.max(node.start, node.end);
    for (const parent of parents) {
      const low = first ? NaturalGrower.enters(parent, crown.crown.base) : 0;
      if (low >= 1) continue;
      const count = Math.round(node.count * (parent.length / longest) * (1 - low));
      let turn = rnd() * Math.PI * 2;
      for (let i = 0; i < count && out.length < room; i++) {
        const place = Math.min(Math.max((i + 0.5 + (rnd() - 0.5) * 0.7) / count, 0), 1);
        turn += spin + (rnd() - 0.5) * 0.5;
        const base = TreeBranches.at(parent, low + (1 - low) * (from + (to - from) * place));
        const dir = this.leaving(base.along, turn, i, angle * (0.8 + rnd() * 0.4), first ? 0 : node.flatness);
        const room = crown.reach(base.at, dir);
        // Near the edge they are short, but there are some: no bare ends.
        const wanted = first ? Math.max(room * node.length, 0.05) : Math.max(Math.min(node.length * parent.length, room * 1.1), node.length * parent.length * 0.4);
        const length = wanted * TreeCurves.at(node.lengthCurve, place) * (0.78 + rnd() * 0.24);
        const share = Math.min(Math.max(length / (first ? crown.crown.width : node.length * longest), 0.2), 1);
        const radius = Math.min(base.radius * node.radius * Math.sqrt(share), base.radius * 0.9);
        if (length < Math.max(0.01, base.radius * 1.5) || radius < 0.0003) continue;
        const outward = first ? 0 : 0.12 * (1 - node.flatness);
        const pull = Vec.add([0, -node.gravity * 0.3, 0], Vec.scale(crown.outward(base.at), outward));
        const line = this.path(base.at, dir, length, Math.max(2, Math.round(length / BRANCH_STEP)), { randomness: node.randomness, pull }, false);
        const radii = NaturalGrower.taper(line.length, radius, 0.85);
        const sway = (0.25 + 0.2 * parent.level) * Math.min(1, length * 3);
        out.push(NaturalGrower.swollen({
          points: line, radii, wind: line.map((_, k) => base.wind + sway * (k / (line.length - 1))),
          phase: parent.level === 0 ? rnd() : parent.phase + (rnd() - 0.5) * 0.2, length, level: parent.level + 1,
        }, base.radius));
      }
    }
    return out;
  }

  /** The direction a branch leaves its parent in. */
  private leaving(along: V3, turn: number, i: number, tilt: number, flatness: number): V3 {
    const [u, v] = Vec.basis(along);
    let side = Vec.add(Vec.scale(u, Math.cos(turn)), Vec.scale(v, Math.sin(turn)));
    if (flatness > 0 && Math.abs(along[1]) < 0.9) {
      // To the left and right in turns, level with the ground.
      const level = Vec.scale(Vec.normalize(Vec.cross(along, UP)), i % 2 ? 1 : -1);
      side = Vec.normalize(Vec.add(Vec.scale(side, 1 - flatness), Vec.scale(level, flatness)));
    }
    return Vec.normalize(Vec.add(Vec.scale(along, Math.cos(tilt)), Vec.scale(side, Math.sin(tilt))));
  }

  /** A line of points that turns a little more one way, then another. */
  private path(from: V3, start: V3, length: number, segments: number, bend: Bend, inCrown: boolean): V3[] {
    const { rnd } = this;
    const step = length / segments;
    // By length, so short segments do not make it more crooked.
    const crooked = bend.randomness * Math.sqrt(step) * 1.5, pulled = step / Math.max(length, 0.15);
    const points: V3[] = [from];
    let p = from, dir = start, drift: V3 = [0, 0, 0];
    for (let i = 0; i < segments; i++) {
      drift = Vec.add(Vec.scale(drift, 0.6), [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1]);
      dir = Vec.normalize(Vec.add(Vec.add(dir, Vec.scale(drift, crooked)), Vec.scale(bend.pull, pulled * 4)));
      p = Vec.add(p, Vec.scale(dir, step));
      if (inCrown && i > 2 && p[1] > this.crown.crown.base && !this.crown.holds(p)) break;
      points.push(p);
    }
    return points;
  }

  private leaves(node: TreeLeafNode, parents: TreeBranch[], room: number): TreeLeaf[] {
    const { rnd } = this;
    const out: TreeLeaf[] = [];
    const longest = Math.max(...parents.map((p) => p.length), 1e-6);
    for (const parent of parents) {
      const count = Math.max(1, Math.round(node.count * (parent.length / longest)));
      for (let i = 0; i < count && out.length < room; i++) {
        // One always at the tip: no bare ends.
        const t = i === 0 ? 1 : node.start + (1 - node.start) * ((i - rnd() * 0.8) / count);
        const base = TreeBranches.at(parent, t);
        out.push({
          at: base.at, along: base.along, size: node.size * (0.75 + rnd() * 0.5), wind: base.wind + 0.1, phase: parent.phase + rnd() * 0.15,
          rank: rnd(), turn: rnd() * Math.PI * 2,
        });
      }
    }
    return out;
  }

  /** How far along a branch it is above a height: 0 all of it, 1 none. */
  private static enters(b: TreeBranch, height: number): number {
    const i = b.points.findIndex((p) => p[1] >= height);
    return i < 0 ? 1 : i / (b.points.length - 1);
  }

  private static taper(points: number, radius: number, amount: number): number[] {
    return Array.from({ length: points }, (_, i) => radius * (1 - amount * (i / (points - 1)) ** 0.9));
  }

  /** Thicker where it leaves its parent: a wide foot inside it, and two rings to narrow. */
  private static swollen(b: TreeBranch, parentRadius: number): TreeBranch {
    const [foot, next] = b.points, span = Vec.magnitude(Vec.sub(next, foot));
    const r = b.radii[0];
    const at = (d: number): V3 => Vec.lerp(foot, next, d / span);
    const surface = parentRadius * 0.95, free = surface + r * 1.8;
    if (free >= span * 0.9) {
      b.radii[0] = Math.min(r * 1.35, parentRadius);
      return b;
    }
    const wind = b.wind[0];
    return {
      ...b,
      points: [foot, at(surface), at(free), ...b.points.slice(1)],
      radii: [Math.min(r * 1.6, parentRadius), Math.min(r * 1.4, parentRadius * 0.95), r, ...b.radii.slice(1)],
      wind: [wind, wind, wind, ...b.wind.slice(1)],
    };
  }
}
