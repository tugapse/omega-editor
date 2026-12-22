import { ShapePoints } from '@editor/inspectors/sprite-shape-inspector/shape-points';

describe('ShapePoints', () => {
  it('changes one coordinate, refusing what is not a number', () => {
    const points: [number, number][] = [[0, 0], [1, 1]];
    expect(ShapePoints.setCoordinate(points, 1, 0, 2.5)).toEqual([[0, 0], [2.5, 1]]);
    expect(ShapePoints.setCoordinate(points, 1, 0, NaN)).toBeNull();
    expect(ShapePoints.setCoordinate(points, 5, 0, 1)).toBeNull();
    expect(points[1]).toEqual([1, 1]);
  });

  it('appends a point carrying on from the last side', () => {
    expect(ShapePoints.append([[0, 0], [2, 1]])).toEqual([[0, 0], [2, 1], [4, 2]]);
    expect(ShapePoints.append([[3, 3]])).toEqual([[3, 3], [4, 3]]);
    expect(ShapePoints.append([])).toEqual([[0, 0]]);
  });
});
