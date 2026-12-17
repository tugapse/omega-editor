import { HexColor } from '../../../shared/hex-color';

/**
 * @description Tests the utility functions for terrain inspection, specifically focusing on
 * the conversion between RGB tuples (normalized 0..1) and hexadecimal color strings.
 * This suite verifies correct clamping of out-of-range values during hex conversion
 * and accurate parsing back to normalized RGB values.
 */
describe('terrain-inspector.utils', () => {
  /**
   * @description Tests the hex conversion function, ensuring correct mapping from
   * RGB tuples to hex strings and proper clamping of values outside the [0, 1] range.
   * @example
   * hex([0, 0, 0]) returns '#000000'.
   * hex([1.5, -0.5, 0.5]) returns '#ff0080' due to clamping.
   */
  it('converts RGB 0..1 tuples to hex strings and clamps out-of-range values', () => {
    expect(HexColor.from([0, 0, 0])).toBe('#000000');
    expect(HexColor.from([1, 1, 1])).toBe('#ffffff');
    expect(HexColor.from([1.5, -0.5, 0.5])).toBe('#ff0080');
  });

  /**
   * @description Tests the function that parses a hexadecimal color string back into
   * a normalized RGB tuple (0..1).
   * @example
   * HexColor.toRgb('#ff0080') should yield [1, 0, 128/255].
   */
  it('parses hex strings back into RGB 0..1 tuples', () => {
    const rgb = HexColor.toRgb('#ff0080');
    expect(rgb[0]).toBeCloseTo(1, 3);
    expect(rgb[1]).toBeCloseTo(0, 3);
    expect(rgb[2]).toBeCloseTo(128 / 255, 3);
  });
});