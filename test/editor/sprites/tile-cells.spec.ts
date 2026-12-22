import { mat4, vec3 } from 'gl-matrix';
import { TileCells } from 'src/editor/sprites/tile-cells';

describe('TileCells', () => {
  it('finds the cell a ray from the front points at, in the entity space', () => {
    const model = mat4.fromTranslation(mat4.create(), [10, 0, 0]);
    const local = TileCells.localHit(vec3.fromValues(12.5, 3.2, 20), vec3.fromValues(0, 0, -1), model)!;
    expect(local[0]).toBeCloseTo(2.5);
    expect(local[1]).toBeCloseTo(3.2);
    expect(TileCells.cell(local, 1, 16, 16)).toEqual([2, 3]);
    expect(TileCells.cell(local, 0.5, 16, 16)).toEqual([5, 6]);
  });

  it('has no cell outside the grid, or for a ray along or away from the plane', () => {
    expect(TileCells.cell([-0.1, 2], 1, 4, 4)).toBeNull();
    expect(TileCells.cell([4, 2], 1, 4, 4)).toBeNull();
    expect(TileCells.localHit(vec3.fromValues(0, 0, 5), vec3.fromValues(1, 0, 0), mat4.create())).toBeNull();
    expect(TileCells.localHit(vec3.fromValues(0, 0, 5), vec3.fromValues(0, 0, 1), mat4.create())).toBeNull();
  });

  it('fills the cells between two points of a stroke', () => {
    expect(TileCells.line([0, 0], [3, 1])).toEqual([[0, 0], [1, 0], [2, 1], [3, 1]]);
    expect(TileCells.line([2, 2], [2, 2])).toEqual([[2, 2]]);
  });
});
