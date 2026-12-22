import { ShapeHandles } from '@editor/sprites/shape-handles';

describe('ShapeHandles', () => {
  const square: [number, number][] = [[0, 0], [100, 0], [100, 100], [0, 100]];

  it('finds the nearest point within reach, or none', () => {
    expect(ShapeHandles.nearestPoint(square, [96, 3], 10)).toBe(1);
    expect(ShapeHandles.nearestPoint(square, [50, 50], 10)).toBe(-1);
    expect(ShapeHandles.nearestPoint([null, [5, 5]], [4, 4], 10)).toBe(1);
  });

  it('finds the side under the mouse, the closing one only when closed', () => {
    expect(ShapeHandles.nearestSide(square, false, [50, 2], 5)).toBe(0);
    expect(ShapeHandles.nearestSide(square, true, [2, 50], 5)).toBe(3);
    expect(ShapeHandles.nearestSide(square, false, [2, 50], 5)).toBe(-1);
  });

  it('inserts and removes points without touching the original', () => {
    const inserted = ShapeHandles.insert(square, 0, [50, 0]);
    expect(inserted.length).toBe(5);
    expect(inserted[1]).toEqual([50, 0]);
    expect(square.length).toBe(4);
    expect(ShapeHandles.remove(square, 1, 3).length).toBe(3);
    expect(ShapeHandles.remove(square, 1, 4).length).toBe(4);
  });

  it('rounds to hundredths and compares point lists', () => {
    expect(ShapeHandles.rounded([1.23456, -0.016])).toEqual([1.23, -0.02]);
    expect(ShapeHandles.same(square, square.map((p) => [p[0], p[1]]))).toBeTrue();
    expect(ShapeHandles.same(square, square.slice(1))).toBeFalse();
  });
});
