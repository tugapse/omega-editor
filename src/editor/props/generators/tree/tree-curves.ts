import { TreeCurve } from '../../prop-types';

/** Reads the curves of a tree recipe. */
export class TreeCurves {
  /**
   * A curve's value at x (straight lines between its points, flat past its ends).
   * @param curve The points, x rising.
   * @param x 0…1.
   */
  static at(curve: TreeCurve, x: number): number {
    if (!curve.length) return 1;
    if (x <= curve[0][0]) return curve[0][1];
    for (let i = 1; i < curve.length; i++) {
      const [x1, y1] = curve[i];
      if (x <= x1) {
        const [x0, y0] = curve[i - 1];
        return x1 > x0 ? y0 + ((x - x0) / (x1 - x0)) * (y1 - y0) : y1;
      }
    }
    return curve[curve.length - 1][1];
  }
}
