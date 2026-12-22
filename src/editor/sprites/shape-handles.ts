import type { Point2 } from 'omega-game-engine';

/** A point on the screen, in the renderer's pixels; null when behind the camera. */
export type ScreenPoint = readonly [number, number] | null;

/** Finding and changing a sprite shape's points under the mouse. */
export class ShapeHandles {
  /** The point within `radius` pixels of the mouse (the nearest), or -1. */
  static nearestPoint(screen: readonly ScreenPoint[], mouse: readonly [number, number], radius: number): number {
    let best = -1, bestDistance = radius;
    screen.forEach((p, i) => {
      if (!p) return;
      const d = Math.hypot(p[0] - mouse[0], p[1] - mouse[1]);
      if (d <= bestDistance) {
        best = i;
        bestDistance = d;
      }
    });
    return best;
  }

  /** The side within `radius` pixels of the mouse: a new point goes after `index`. */
  static nearestSide(screen: readonly ScreenPoint[], closed: boolean, mouse: readonly [number, number], radius: number): number {
    let best = -1, bestDistance = radius;
    const sides = closed ? screen.length : screen.length - 1;
    for (let i = 0; i < sides; i++) {
      const a = screen[i], b = screen[(i + 1) % screen.length];
      if (!a || !b) continue;
      const d = ShapeHandles.toSegment(mouse, a, b);
      if (d <= bestDistance) {
        best = i;
        bestDistance = d;
      }
    }
    return best;
  }

  /** The points with one more after `index`. */
  static insert(points: readonly Point2[], index: number, point: Point2): Point2[] {
    const out = points.map((p) => [p[0], p[1]] as Point2);
    out.splice(index + 1, 0, [point[0], point[1]]);
    return out;
  }

  /** The points without the one at `index`, unless that leaves fewer than `min`. */
  static remove(points: readonly Point2[], index: number, min: number): Point2[] {
    const out = points.map((p) => [p[0], p[1]] as Point2);
    if (out.length > min && index >= 0 && index < out.length) out.splice(index, 1);
    return out;
  }

  /** The same points. */
  static same(a: readonly Point2[], b: readonly Point2[]): boolean {
    return a.length === b.length && a.every((p, i) => p[0] === b[i][0] && p[1] === b[i][1]);
  }

  /** A point rounded to hundredths, so typed and dragged values read well. */
  static rounded(p: readonly [number, number]): Point2 {
    return [Math.round(p[0] * 100) / 100, Math.round(p[1] * 100) / 100];
  }

  private static toSegment(p: readonly [number, number], a: readonly [number, number], b: readonly [number, number]): number {
    const dx = b[0] - a[0], dy = b[1] - a[1], len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2)) : 0;
    return Math.hypot(p[0] - (a[0] + dx * t), p[1] - (a[1] + dy * t));
  }
}
