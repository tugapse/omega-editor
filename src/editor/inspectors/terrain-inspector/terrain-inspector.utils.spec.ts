import { fromHex, hex } from './terrain-inspector.utils';

describe('terrain-inspector.utils', () => {
  it('converts RGB 0..1 tuples to hex strings and clamps out-of-range values', () => {
    expect(hex([0, 0, 0])).toBe('#000000');
    expect(hex([1, 1, 1])).toBe('#ffffff');
    expect(hex([1.5, -0.5, 0.5])).toBe('#ff0080');
  });

  it('parses hex strings back into RGB 0..1 tuples', () => {
    const rgb = fromHex('#ff0080');
    expect(rgb[0]).toBeCloseTo(1, 3);
    expect(rgb[1]).toBeCloseTo(0, 3);
    expect(rgb[2]).toBeCloseTo(128 / 255, 3);
  });
});
