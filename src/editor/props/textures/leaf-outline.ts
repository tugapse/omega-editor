/**
 * Outlines of drawn leaves. Each form answers, for a point in the leaf's own
 * frame, how far it is from the middle to the edge. Pure.
 */
import { LeafForm } from '../prop-types';

/** Each form's natural half width against its half length. */
export const FORM_WIDTH: Record<LeafForm, number> = { oval: 0.42, pointed: 0.3, heart: 0.85, lobed: 0.55, maple: 1, needle: 0.06 };

/** The lobes of a maple leaf: direction from the tip's, and length in half leaves. */
const MAPLE = [[0, 1.4], [0.85, 1.1], [-0.85, 1.1], [1.75, 0.65], [-1.75, 0.65]].map(([angle, length]) => ({ cos: Math.cos(angle), sin: Math.sin(angle), length }));
/** Where the lobes meet along the leaf. */
const MAPLE_CENTRE = -0.4;

/** The outlines of the leaves' forms. */
export class LeafOutline {
  /**
   * Where a point is in a leaf.
   * @param form The outline.
   * @param k Along the leaf: -1 at its base, 1 at its tip.
   * @param w Across it, in natural half widths.
   * @param teeth Depth of the edge's teeth, 0 to 1.
   * @returns 0 on a main vein, 1 at the edge, more outside.
   */
  static reach(form: LeafForm, k: number, w: number, teeth: number): number {
    if (k < -1 || k > 1) return Infinity;
    if (form === 'maple') return LeafOutline.mapleReach(k, w, teeth);
    const s = (k + 1) / 2;
    const half = LeafOutline.halfWidth(form, k, s) * LeafOutline.tooth(s * 9, teeth);
    const a = Math.abs(w);
    // The notch where a heart's stalk joins.
    if (form === 'heart' && s < 0.14 && a < 0.45 * (1 - s / 0.14)) return Infinity;
    return half > 0 ? a / half : Infinity;
  }

  private static halfWidth(form: LeafForm, k: number, s: number): number {
    const round = Math.sqrt(1 - k * k);
    switch (form) {
      case 'pointed': return Math.sin(Math.PI * s ** 0.75) ** 1.3;
      case 'heart': return s < 0.26 ? Math.sqrt(1 - ((0.26 - s) / 0.26) ** 2) : Math.cos(((s - 0.26) / 0.74) * Math.PI * 0.5) ** 0.85;
      case 'lobed': return round * (0.45 + 0.65 * s) * (0.72 + 0.4 * Math.cos(s * Math.PI * 7));
      default: return round * (1 - 0.35 * Math.max(k, 0));
    }
  }

  private static mapleReach(k: number, w: number, teeth: number): number {
    let best = Infinity;
    for (const lobe of MAPLE) {
      const along = (k - MAPLE_CENTRE) * lobe.cos + w * lobe.sin;
      const t = along / lobe.length;
      if (t < 0 || t > 1) continue;
      const across = Math.abs(w * lobe.cos - (k - MAPLE_CENTRE) * lobe.sin);
      const half = lobe.length * 0.32 * Math.min(1, 0.5 + t * 1.6) * (1 - t) ** 0.6 * LeafOutline.tooth(t * 4, teeth);
      if (half > 0) best = Math.min(best, across / half);
    }
    return best;
  }

  /** A saw edge pointing to the tip: how much of the width is left. */
  private static tooth(at: number, depth: number): number {
    return 1 - depth * 0.4 * (at - Math.floor(at));
  }
}

