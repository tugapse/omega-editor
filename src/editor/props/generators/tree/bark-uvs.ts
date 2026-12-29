/**
 * Where the bark's texture goes on a branch: a whole number of tiles round it
 * and as many up it as keep them in proportion, whatever its girth and length.
 * Pure.
 */
import type { TreeBranch } from './tree-skeleton';
import { Vec } from './vec';

/** Part of the bark's half of the atlas that repeats its other side, so neighbours do not bleed in. */
export const BARK_GUTTER = 8 / 256;
const BARK_U0 = 0.5 * BARK_GUTTER, BARK_U1 = 0.5 - BARK_U0;
/** Thin tips count as this part of the branch's foot, so the tiles do not get tiny there. */
const THINNEST = 0.35;

/** How the bark is laid out. */
export interface BarkTiling {
  /** Tiles round the foot of the trunk; thinner branches take fewer. */
  around: number;
  /** Height of a tile over its width. */
  stretch: number;
}

/** A line of vertices up a branch. */
export interface BarkColumn {
  /** Radians round the branch. */
  angle: number;
  u: number;
}

/** Lays the bark out on branches. */
export class BarkUvs {
  /**
   * Tiles round a branch, in proportion to the trunk's.
   * @param branch The branch.
   * @param trunkRadius Radius at the trunk's foot.
   * @param tiling The layout.
   */
  static tilesAround(branch: TreeBranch, trunkRadius: number, tiling: BarkTiling): number {
    const share = trunkRadius > 0 ? branch.radii[0] / trunkRadius : 1;
    return Math.max(1, Math.round(tiling.around * share));
  }

  /**
   * The columns of vertices round a branch. Where a tile ends and the next
   * starts there are two in the same place: the tile is part of an atlas, so
   * the texture cannot run on by itself.
   * @param sides The fewest sides.
   * @param tiles Tiles round it.
   */
  static columns(sides: number, tiles: number): BarkColumn[] {
    const each = Math.max(1, Math.ceil(sides / tiles));
    const out: BarkColumn[] = [];
    for (let k = 0; k < tiles; k++) {
      for (let s = 0; s <= each; s++) {
        out.push({ angle: ((k + s / each) / tiles) * Math.PI * 2, u: BARK_U0 + (s / each) * (BARK_U1 - BARK_U0) });
      }
    }
    return out;
  }

  /**
   * The texture's v at each point of a branch: it moves on by as many tiles as
   * the surface is long there.
   * @param b The branch.
   * @param tiles Tiles round it.
   * @param stretch Height of a tile over its width.
   */
  static along(b: TreeBranch, tiles: number, stretch: number): number[] {
    const thinnest = b.radii[0] * THINNEST;
    // Each branch starts somewhere else in the bark, so they do not look alike.
    let v = ((b.phase % 1) + 1) % 1;
    const out = [v];
    for (let i = 1; i < b.points.length; i++) {
      const radius = Math.max((BarkUvs.girth(b, i - 1) + BarkUvs.girth(b, i)) / 2, thinnest, 1e-6);
      const tileHeight = ((2 * Math.PI * radius) / tiles) * stretch;
      v += Vec.magnitude(Vec.sub(b.points[i], b.points[i - 1])) / tileHeight;
      out.push(v);
    }
    return out;
  }

  /** The radius at a point, with the roots' average. */
  private static girth(b: TreeBranch, i: number): number {
    return b.radii[i] * (1 + (b.flare?.amount[i] ?? 0) * 0.55);
  }
}
