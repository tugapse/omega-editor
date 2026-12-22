import type { Point2 } from 'omega-game-engine';

/** Changes to a shape's point list made in the inspector (pure). */
export class ShapePoints {
  /** The points with one coordinate of one changed; null when the value is not a number. */
  static setCoordinate(points: readonly Point2[], index: number, axis: 0 | 1, value: number): Point2[] | null {
    if (!Number.isFinite(value) || index < 0 || index >= points.length) return null;
    const out = ShapePoints.copy(points);
    out[index][axis] = Math.round(value * 1000) / 1000;
    return out;
  }

  /** The points with a new one past the last, as far on as the last side goes (or one unit right). */
  static append(points: readonly Point2[]): Point2[] {
    const out = ShapePoints.copy(points);
    const last = out[out.length - 1], before = out[out.length - 2];
    if (!last) return [[0, 0]];
    const step: Point2 = before ? [last[0] - before[0], last[1] - before[1]] : [1, 0];
    const len = Math.hypot(step[0], step[1]);
    const next: Point2 = len > 1e-6 ? [last[0] + step[0], last[1] + step[1]] : [last[0] + 1, last[1]];
    out.push([Math.round(next[0] * 100) / 100, Math.round(next[1] * 100) / 100]);
    return out;
  }

  static copy(points: readonly Point2[]): Point2[] {
    return points.map((p) => [p[0], p[1]]);
  }
}
