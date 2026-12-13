import { vec3 } from 'gl-matrix';
import { standOffFor, orthoSizeFor, orthoSizeToFrame, view2DPosition, viewPivot, VIEW_2D_STAND_OFF } from './viewport-2d';

describe('viewport 2D helpers', () => {
  it('pivots on the z = 0 plane when the view reaches it', () => {
    const p = viewPivot(vec3.fromValues(1, 2, 10), vec3.fromValues(0, 0, -1));
    expect(Array.from(p)).toEqual([1, 2, 0]);
  });

  it('pivots a few metres ahead when the view never reaches z = 0', () => {
    const p = viewPivot(vec3.fromValues(0, 0, 10), vec3.fromValues(0, 0, 1));
    expect(Array.from(p)).toEqual([0, 0, 20]);
  });

  it('matches the perspective height at the pivot distance', () => {
    expect(orthoSizeFor(10, 90)).toBeCloseTo(10, 5);
  });

  it('stands the 2D camera in front of the pivot along +Z', () => {
    expect(Array.from(view2DPosition(vec3.fromValues(3, 4, 5)))).toEqual([3, 4, 5 + VIEW_2D_STAND_OFF]);
  });

  it('stands as deep as the content needs, within limits', () => {
    expect(standOffFor(10, 2000)).toBe(VIEW_2D_STAND_OFF);
    expect(standOffFor(500, 2000)).toBeCloseTo(550, 5);
    expect(standOffFor(5000, 2000)).toBe(1000);
  });

  it('frames a radius with margin, or uses a default for empty entities', () => {
    expect(orthoSizeToFrame(10)).toBeCloseTo(12, 5);
    expect(orthoSizeToFrame(0)).toBe(5);
  });
});
