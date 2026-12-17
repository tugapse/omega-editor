/**
 * @type {tuple<number, number>}
 * @description The range of brush sizes (minimum and maximum) controlled by Ctrl + wheel.
 */
export const BRUSH_SIZE_RANGE: [number, number] = [1, 80];

/** The size of the terrain brush. */
export class BrushSize {
  /**
   * Calculates the brush size based on the current radius and the number of wheel notches.
   * @param {number} radius - The current brush radius.
   * @param {number} notches - The number of wheel notches (positive for larger, negative for smaller).
   * @returns {number} The calculated and clamped brush size in meters.
   */
  static afterWheel(radius: number, notches: number): number {
    const next = radius * Math.pow(1.12, notches);
    const rounded =
      notches > 0
        ? Math.max(Math.round(next), radius + 1)
        : Math.min(Math.round(next), radius - 1);
    return Math.min(Math.max(rounded, BRUSH_SIZE_RANGE[0]), BRUSH_SIZE_RANGE[1]);
  }
}
