/**
 * A tree skeleton as one mesh: every branch a tube of bark, every leaf a clump
 * or a pair of crossed cards. The bark takes the left half of the atlas, the
 * leaves the right half. Each vertex also gets its wind and AO, kept beside
 * the mesh for the bake. Pure.
 */
import { RawMesh } from '../../bake/mesh-bake';
import { TreeLeafShape } from '../../prop-types';
import { TreeBranch, TreeLeaf, TreeSkeleton } from './tree-skeleton';
import { BarkTiling, BarkUvs } from './bark-uvs';
import { LeafFronds } from './leaf-fronds';
import { LeafSprays, SprayCard } from './leaf-sprays';
import { V3 } from './tree-math';
import { Vec } from './vec';

/** How coarse a level of detail is. */
export interface TreeDetail {
  /** Keep one point in this many along branches. */
  pointStep: number;
  /** Sides around the trunk and around branches. */
  trunkSides: number;
  branchSides: number;
  /** Branches thinner than this (tree heights) are left out. */
  minRadius: number;
  /** Part of the leaves kept (the rest by rank), and how much bigger they get to fill in. */
  leafKeep: number;
  /** Clumps with fewer faces. */
  coarseClumps: boolean;
  /** Cards in a spray, and rows of vertices in each. */
  sprayCards: number;
  sprayRows: number;
  /** Rows of vertices along a palm's frond. */
  frondRows: number;
}

export const TREE_DETAIL: readonly TreeDetail[] = [
  { pointStep: 1, trunkSides: 10, branchSides: 6, minRadius: 0, leafKeep: 1, coarseClumps: false, sprayCards: 2, sprayRows: 3, frondRows: 8 },
  { pointStep: 2, trunkSides: 7, branchSides: 4, minRadius: 0.0012, leafKeep: 0.6, coarseClumps: false, sprayCards: 2, sprayRows: 2, frondRows: 5 },
  { pointStep: 3, trunkSides: 5, branchSides: 3, minRadius: 0.0025, leafKeep: 0.4, coarseClumps: true, sprayCards: 2, sprayRows: 2, frondRows: 4 },
  { pointStep: 5, trunkSides: 4, branchSides: 3, minRadius: 0.005, leafKeep: 0.2, coarseClumps: true, sprayCards: 2, sprayRows: 2, frondRows: 3 },
];

/** The mesh and, per vertex, [windLevel, windPhase, ao, tint]. */
export interface TreeMesh {
  mesh: RawMesh;
  extra: Float32Array;
}

/** The leaves' inner part of the atlas (a margin keeps neighbours from bleeding in). */
const LEAF_U0 = 0.5 + 2 / 512, LEAF_U1 = 1 - 2 / 512, LEAF_V0 = 2 / 256, LEAF_V1 = 1 - 2 / 256;

/** The tint that leaves the texture as it is. */
const NO_TINT = 0.5;

/** Builds the meshes of a grown tree: bark tubes and leaf clumps or cards. */
export class TreeMeshBuilder {
  /**
   * Builds the mesh of a skeleton at one level of detail.
   * @param skeleton The tree.
   * @param shape Clumps or cards.
   * @param detail How coarse.
   * @param bark How the bark is laid out.
   */
  static build(skeleton: TreeSkeleton, shape: TreeLeafShape, detail: TreeDetail, bark: BarkTiling): TreeMesh {
    const mesh: RawMesh = { positions: [], normals: [], uvs: [], indices: [] };
    const extra: number[] = [];
    const crown = TreeMeshBuilder.crown(skeleton.leaves);
    const trunkRadius = skeleton.branches[0]?.radii[0] ?? 0;
    for (const b of skeleton.branches) {
      if (b.level > 0 && b.radii[0] < detail.minRadius) continue;
      // Twigs are thin: fewer sides than the branches they grow on.
      const sides = b.level === 0 ? detail.trunkSides : b.level === 1 ? detail.branchSides : Math.max(3, detail.branchSides - 2);
      TreeMeshBuilder.tube(b, sides, detail.pointStep, BarkUvs.tilesAround(b, trunkRadius, bark), bark.stretch, mesh, extra);
    }
    const boost = Math.pow(1 / detail.leafKeep, 0.5);
    // Fronds are few and big: most stay, and stay as long as they are.
    const keep = shape === 'fronds' ? Math.min(1, detail.leafKeep * 1.6) : detail.leafKeep;
    for (const [index, leaf] of skeleton.leaves.entries()) {
      if (leaf.rank >= keep) continue;
      if (shape === 'cards') TreeMeshBuilder.card(leaf, leaf.size * boost * 1.6, crown, mesh, extra);
      else if (shape === 'sprays') TreeMeshBuilder.spray(leaf, leaf.size * boost * 1.6, crown, detail, mesh, extra);
      else if (shape === 'fronds') TreeMeshBuilder.sheets(leaf, LeafFronds.halves(leaf, index, leaf.size, detail.frondRows), crown, mesh, extra);
      else TreeMeshBuilder.clump(leaf, leaf.size * boost, crown, detail.coarseClumps, mesh, extra);
    }
    return { mesh, extra: Float32Array.from(extra) };
  }

  /** The middle of the leaves and how far they reach from it: the crown, for leaf normals and AO. */
  private static crown(leaves: TreeLeaf[]): { center: V3; radius: number } {
    if (!leaves.length) return { center: [0, 0.6, 0], radius: 0.4 };
    let c: V3 = [0, 0, 0];
    for (const l of leaves) c = Vec.add(c, l.at);
    c = Vec.scale(c, 1 / leaves.length);
    let r = 0;
    for (const l of leaves) r = Math.max(r, Vec.magnitude(Vec.sub(l.at, c)));
    return { center: c, radius: r || 0.4 };
  }

  /** The points a level keeps: every `step`-th, and always the last. */
  private static kept(count: number, step: number): number[] {
    const out: number[] = [];
    for (let i = 0; i < count; i += step) out.push(i);
    if (out[out.length - 1] !== count - 1) out.push(count - 1);
    return out;
  }

  private static tube(b: TreeBranch, sides: number, step: number, tiles: number, stretch: number, mesh: RawMesh, extra: number[]): void {
    const idx = TreeMeshBuilder.kept(b.points.length, Math.max(1, step));
    if (idx.length < 2) return;
    const first = mesh.positions.length / 3;
    const columns = BarkUvs.columns(sides, tiles);
    // From every point, so all levels of detail have the bark in the same place.
    const heights = BarkUvs.along(b, tiles, stretch);
    let u: V3 | null = null;
    idx.forEach((i, k) => {
      const prev = b.points[idx[Math.max(k - 1, 0)]], next = b.points[idx[Math.min(k + 1, idx.length - 1)]];
      const t = Vec.normalize(Vec.sub(next, prev));
      // Parallel transport: each ring turns the least from the one before, so the tube does not twist.
      if (!u) u = Vec.basis(t)[0];
      else u = Vec.normalize(Vec.sub(u, Vec.scale(t, Vec.dot(u, t))));
      const v = Vec.cross(t, u);
      const along = i / (b.points.length - 1);
      for (const { angle: a, u: across } of columns) {
        const n = Vec.add(Vec.scale(u, Math.cos(a)), Vec.scale(v, Math.sin(a)));
        let r = b.radii[i];
        if (b.flare && b.flare.amount[i] > 0) {
          const lobes = b.flare.count > 0 ? 0.55 + 0.45 * Math.cos(b.flare.count * a + b.flare.turn) : 1;
          r *= 1 + b.flare.amount[i] * lobes;
        }
        const p = Vec.add(b.points[i], Vec.scale(n, r));
        mesh.positions.push(p[0], p[1], p[2]);
        mesh.normals.push(n[0], n[1], n[2]);
        mesh.uvs.push(across, heights[i]);
        // Darker low on the trunk and where branches are deep in the crown.
        const ao = b.level === 0 ? 0.5 + 0.5 * Math.min(1, p[1] * 2.5) : 0.62 + 0.3 * along;
        extra.push(b.wind[i], b.phase, ao, NO_TINT);
      }
    });
    for (let k = 0; k + 1 < idx.length; k++) {
      for (let s = 0; s + 1 < columns.length; s++) {
        // Between two tiles the columns are in the same place: no face there.
        if (columns[s + 1].u < columns[s].u) continue;
        const a = first + k * columns.length + s, c = a + columns.length;
        mesh.indices.push(a, a + 1, c, a + 1, c + 1, c);
      }
    }
  }

  /** A leaf's normal: mostly away from the crown's middle, so the crown shades as one volume. */
  private static leafNormal(p: V3, own: V3, crown: { center: V3 }): V3 {
    return Vec.normalize(Vec.add(Vec.scale(Vec.normalize(Vec.sub(p, crown.center)), 0.7), Vec.scale(own, 0.3)));
  }

  /** A spray's normal: out of the crown and to the sky, whichever side of the card is up. */
  private static sprayNormal(p: V3, own: V3, crown: { center: V3 }): V3 {
    const out = Vec.normalize(Vec.sub(p, crown.center));
    return Vec.normalize(Vec.add(Vec.add(Vec.scale(out, 0.6), [0, 0.45, 0]), Vec.scale(own, own[1] < 0 ? -0.35 : 0.35)));
  }

  /** Darker inside the crown and underneath. */
  private static leafAo(p: V3, crown: { center: V3; radius: number }): number {
    const out = Math.min(Vec.magnitude(Vec.sub(p, crown.center)) / crown.radius, 1);
    const below = Math.min(Math.max((p[1] - crown.center[1]) / crown.radius + 0.6, 0), 1);
    return 0.38 + 0.42 * out * out + 0.2 * below;
  }

  /**
   * Where a point of a clump (a unit sphere) is in the leaf tile, -1…1: out from
   * the top by its angle, so the sides get as much texture as the top.
   */
  private static clumpUv(v: V3): [number, number] {
    const flat = Math.hypot(v[0], v[2]);
    const out = flat > 0 ? Math.atan2(flat, v[1]) / Math.PI / flat : 0;
    return [v[0] * out, v[2] * out];
  }

  private static clump(leaf: TreeLeaf, size: number, crown: { center: V3; radius: number }, coarse: boolean, mesh: RawMesh, extra: number[]): void {
    const shape = coarse ? OCTA : ICO;
    const first = mesh.positions.length / 3;
    for (const v of shape.v) {
      const turned = Vec.rotate(v, [0, 1, 0], leaf.turn);
      const p = Vec.add(leaf.at, [turned[0] * size, turned[1] * size * 0.75, turned[2] * size]);
      const n = TreeMeshBuilder.leafNormal(p, turned, crown);
      mesh.positions.push(p[0], p[1], p[2]);
      mesh.normals.push(n[0], n[1], n[2]);
      const [cu, cv] = TreeMeshBuilder.clumpUv(v);
      mesh.uvs.push(LEAF_U0 + (LEAF_U1 - LEAF_U0) * (0.5 + cu * 0.5), LEAF_V0 + (LEAF_V1 - LEAF_V0) * (0.5 + cv * 0.5));
      extra.push(leaf.wind, leaf.phase, TreeMeshBuilder.leafAo(p, crown), NO_TINT);
    }
    for (const i of shape.f) mesh.indices.push(first + i);
  }

  private static spray(leaf: TreeLeaf, size: number, crown: { center: V3; radius: number }, detail: TreeDetail, mesh: RawMesh, extra: number[]): void {
    const outward = Vec.normalize(Vec.sub(leaf.at, crown.center));
    TreeMeshBuilder.sheets(leaf, LeafSprays.cards(leaf, size, outward, detail.sprayCards, detail.sprayRows, detail.leafKeep < 1), crown, mesh, extra);
  }

  /** Cards of rows of two vertices, from the twig out. */
  private static sheets(leaf: TreeLeaf, cards: SprayCard[], crown: { center: V3; radius: number }, mesh: RawMesh, extra: number[]): void {
    // Each a little lighter or darker than the next, or the crown looks like one piece.
    const tint = NO_TINT + (((leaf.rank * 7) % 1) - 0.5) * 0.2;
    for (const card of cards) {
      const first = mesh.positions.length / 3;
      for (const v of card) {
        const n = TreeMeshBuilder.sprayNormal(v.at, v.normal, crown);
        mesh.positions.push(v.at[0], v.at[1], v.at[2]);
        mesh.normals.push(n[0], n[1], n[2]);
        mesh.uvs.push(LEAF_U0 + (LEAF_U1 - LEAF_U0) * v.across, LEAF_V1 - (LEAF_V1 - LEAF_V0) * v.up);
        extra.push(leaf.wind + v.up * 0.06, leaf.phase, 0.55 + 0.45 * TreeMeshBuilder.leafAo(v.at, crown), tint);
      }
      for (let i = first; i + 3 < first + card.length; i += 2) mesh.indices.push(i, i + 1, i + 3, i, i + 3, i + 2);
    }
  }

  private static card(leaf: TreeLeaf, size: number, crown: { center: V3; radius: number }, mesh: RawMesh, extra: number[]): void {
    // Two crossed cards along the branch, turned about it.
    const up = Vec.normalize(Vec.add(leaf.along, [0, 0.6, 0]));
    const [a, b] = Vec.basis(up);
    const side0 = Vec.add(Vec.scale(a, Math.cos(leaf.turn)), Vec.scale(b, Math.sin(leaf.turn)));
    for (const side of [side0, Vec.cross(up, side0)]) {
      const first = mesh.positions.length / 3;
      const corners: [number, number][] = [[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 1]];
      const own = Vec.normalize(Vec.cross(side, up));
      for (const [x, y] of corners) {
        const p = Vec.add(Vec.add(leaf.at, Vec.scale(side, x * size)), Vec.scale(up, (y - 0.3) * size));
        const n = TreeMeshBuilder.leafNormal(p, own, crown);
        mesh.positions.push(p[0], p[1], p[2]);
        mesh.normals.push(n[0], n[1], n[2]);
        mesh.uvs.push(LEAF_U0 + (LEAF_U1 - LEAF_U0) * (x + 0.5), LEAF_V1 - (LEAF_V1 - LEAF_V0) * y);
        extra.push(leaf.wind + y * 0.05, leaf.phase, TreeMeshBuilder.leafAo(p, crown), NO_TINT);
      }
      mesh.indices.push(first, first + 1, first + 2, first, first + 2, first + 3);
    }
  }
}

const ICO = (() => {
  const t = (1 + Math.sqrt(5)) / 2;
  const v: V3[] = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]]
    .map((p) => Vec.normalize(p as V3));
  const f = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8,
    3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1];
  return { v, f };
})();
/** An octahedron whose lowest corner is four, one per side: the texture is opened out from there. */
const OCTA = (() => {
  const e = 0.01;
  const v: V3[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, -1], [e, -1, e], [e, -1, -e], [-e, -1, -e], [-e, -1, e]];
  return { v, f: [0, 2, 3, 0, 4, 2, 1, 2, 4, 1, 3, 2, 0, 3, 5, 0, 6, 4, 1, 4, 7, 1, 8, 3] };
})();

