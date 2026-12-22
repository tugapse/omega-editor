import { vec3 } from 'gl-matrix';
import { VIEW_2D_STAND_OFF, Viewport2D } from 'src/editor/viewport/camera/viewport-2d';

/**
 * @description Tests the various helper functions related to 2D viewport calculations,
 * including pivot positioning, camera stand-off distances, and frame sizing.
 */
describe('viewport 2D helpers', () => {
  /**
   * @description Tests that the view pivot correctly snaps to the z=0 plane when the view reaches it.
   */
  it('pivots on the z = 0 plane when the view reaches it', () => {
    const p = Viewport2D.pivot(vec3.fromValues(1, 2, 10), vec3.fromValues(0, 0, -1));
    expect(Array.from(p)).toEqual([1, 2, 0]);
  });

  /**
   * @description Tests that the view pivot maintains a fixed distance ahead when the view never reaches z=0.
   */
  it('pivots a few metres ahead when the view never reaches z = 0', () => {
    const p = Viewport2D.pivot(vec3.fromValues(0, 0, 10), vec3.fromValues(0, 0, 1));
    expect(Array.from(p)).toEqual([0, 0, 20]);
  });

  /**
   * @description Tests the calculation of the perspective height based on a given field of view and distance.
   */
  it('matches the perspective height at the pivot distance', () => {
    expect(Viewport2D.orthoSize(10, 90)).toBeCloseTo(10, 5);
  });

  /**
   * @description Tests that the 2D camera position is correctly offset from the pivot along the +Z axis.
   */
  it('stands the 2D camera in front of the pivot along +Z', () => {
    expect(Array.from(Viewport2D.position(vec3.fromValues(3, 4, 5)))).toEqual([3, 4, 5 + VIEW_2D_STAND_OFF]);
  });

  /**
   * @description Tests the logic for determining the stand-off distance, ensuring it respects content needs or limits.
   */
  it('stands as deep as the content needs, within limits', () => {
    expect(Viewport2D.standOff(10, 2000)).toBe(VIEW_2D_STAND_OFF);
    expect(Viewport2D.standOff(500, 2000)).toBeCloseTo(550, 5);
    expect(Viewport2D.standOff(5000, 2000)).toBe(1000);
  });

  /**
   * @description Tests the function that calculates the required ortho size to frame a given radius, including margin handling.
   */
  it('frames a radius with margin, or uses a default for empty entities', () => {
    expect(Viewport2D.orthoSizeToFrame(10)).toBeCloseTo(12, 5);
    expect(Viewport2D.orthoSizeToFrame(0)).toBe(5);
  });
});