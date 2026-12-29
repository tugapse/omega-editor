/**
 * The space a tree's crown fills: a body of revolution over the trunk, made
 * uneven so no two sides are alike. Branches grow until they reach its edge.
 * Pure.
 */
import { TreeCrown, TreeCrownShape } from '../../prop-types';
import { V3 } from './tree-math';
import { Vec } from './vec';

/** How finely a branch looks for the crown's edge, in tree heights. */
const STEP = 0.02;

/** Width of each shape, 0 to 1, by height in the crown: 0 its bottom, 1 its top. */
const PROFILES: Record<Exclude<TreeCrownShape, 'free'>, (h: number) => number> = {
  round: (h) => Math.sqrt(Math.max(0, 1 - (2 * h - 1) ** 2)),
  oval: (h) => Math.sin(Math.PI * h ** 0.75) ** 0.75,
  cone: (h) => Math.min(1, h * 9 + 0.35) * (1 - h) ** 0.85,
  column: (h) => Math.min(1, h * 5 + 0.3) * Math.sqrt(Math.max(0, 1 - h ** 3)),
  umbrella: (h) => (h < 0.62 ? 0.25 + 0.75 * (h / 0.62) ** 1.6 : Math.sqrt(Math.max(0, 1 - ((h - 0.62) / 0.38) ** 2))),
  dome: (h) => Math.min(1, h * 4 + 0.6) * Math.sqrt(Math.max(0, 1 - h ** 2.4)),
};

/** The crown of one tree. */
export class CrownShape {
  private readonly profile: (h: number) => number;
  private readonly waves: number[];
  /** The trunk: the crown stands round it, however it leans. */
  private axis: readonly V3[] = [];

  /**
   * @param crown The recipe's crown; not a free one.
   * @param rnd The tree's random source: where its bulges are.
   */
  constructor(readonly crown: TreeCrown, rnd: () => number) {
    this.profile = PROFILES[crown.shape === 'free' ? 'round' : crown.shape];
    this.waves = Array.from({ length: 4 }, () => rnd() * Math.PI * 2);
  }

  /**
   * Stands the crown round a trunk.
   * @param points The trunk, from the foot up.
   */
  follow(points: readonly V3[]): void {
    this.axis = points;
  }

  /** Whether a point is in the crown. */
  holds(p: V3): boolean {
    const h = (p[1] - this.crown.base) / (1 - this.crown.base);
    if (h < 0 || h > 1) return false;
    const mid = this.middle(p[1]), x = p[0] - mid[0], z = p[2] - mid[2];
    return Math.hypot(x, z) <= this.crown.width * this.profile(h) * this.unevenness(Math.atan2(z, x), h);
  }

  /**
   * How far a branch goes before it leaves the crown.
   * @param from Where it starts; outside is fine when it goes in.
   * @param dir Its direction.
   * @returns Tree heights; 0 when it never goes in.
   */
  reach(from: V3, dir: V3): number {
    let inside = 0;
    for (let d = 0; d < 1.5; d += STEP) {
      if (this.holds(Vec.add(from, Vec.scale(dir, d)))) inside = d;
      else if (inside > 0) break;
    }
    return inside;
  }

  /** The direction out of the crown at a point. */
  outward(p: V3): V3 {
    return Vec.normalize(Vec.sub(p, this.middle(this.crown.base + (1 - this.crown.base) * 0.45)));
  }

  /** The crown's axis at a height: the trunk there, or straight up from its end. */
  private middle(y: number): V3 {
    const at = this.axis.find((q) => q[1] >= y) ?? this.axis[this.axis.length - 1];
    return at ? [at[0], y, at[2]] : [0, y, 0];
  }

  /** Bulges and hollows round the crown: about 1. */
  private unevenness(turn: number, h: number): number {
    const [a, b, c, d] = this.waves;
    const wave = Math.sin(2 * turn + a + h * 4) + Math.sin(3 * turn + b - h * 6) + 0.7 * Math.sin(5 * turn + c + h * 9) + 0.6 * Math.sin(h * 11 + d);
    return 1 + this.crown.unevenness * 0.17 * wave;
  }
}
