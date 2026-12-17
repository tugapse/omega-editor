/** Colours between the engine (0 to 1 a channel) and CSS hex. */
export class HexColor {
  /**
   * @description Converts an RGB color array (normalized 0-1) into a hexadecimal color string.
   * @param {number[]} c - An array containing three normalized color components [R, G, B].
   * @returns {string} The hexadecimal color string (e.g., "#RRGGBB").
   */
  static from(c: [number, number, number]): string {
    return '#' + c.map((v) => Math.round(Math.min(Math.max(v, 0), 1) * 255).toString(16).padStart(2, '0')).join('');
  }

  /**
   * @description Converts a hexadecimal color string into an RGB color array (normalized 0-1).
   * @param {string} h - The hexadecimal color string (e.g., "#RRGGBB").
   * @returns {[number, number, number]} An array containing the normalized color components [R, G, B].
   */
  static toRgb(h: string): [number, number, number] {
    return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];
  }
}
