/** Rounds and compares quality values. */
export class QualityValue {
  /**
   * Rounds a number to three decimal places.
   * @param v The number to round.
   * @returns The rounded number.
   */
  static round(v: number) {
    return Math.round(v * 1000) / 1000;
  }

  /**
   * Checks if two values are approximately equal, handling floating-point comparisons.
   * @param a The first value.
   * @param b The second value.
   * @returns True if the values are considered equal, false otherwise.
   */
  static same(a: unknown, b: unknown): boolean {
    if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < 1e-6;
    return a === b;
  }
}
