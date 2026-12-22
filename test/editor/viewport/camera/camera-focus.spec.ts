import { vec3 } from 'gl-matrix';
import { CameraFocus } from 'src/editor/viewport/camera/camera-focus';

/**
 * @description Tests the camera-focus logic to ensure correct behavior for centering
 * the origin and fitting the field of view.
 */
describe('camera-focus', () => {
  /**
   * @description Tests that the focus position calculation correctly backs off along the view direction
   * so that the origin point is centered within the view frustum.
   */
  it('backs off along the view direction so the origin is centred', () => {
    const p = CameraFocus.position(vec3.fromValues(10, 0, 0), vec3.fromValues(0, 0, -2), 0, 60);
    expect(Array.from(p)).toEqual([10, 0, 8]);
  });

  /**
   * @description Tests that the focus position calculation results in a distance far enough
   * to accommodate the specified size within the field of view.
   */
  it('goes far enough for the size to fit the field of view', () => {
    const p = CameraFocus.position(vec3.fromValues(0, 0, 0), vec3.fromValues(0, 0, 1), 2, 60);
    // 2 / sin(30°) * 2 = 8
    expect(p[2]).toBeCloseTo(-8);
    const small = CameraFocus.position(vec3.fromValues(0, 0, 0), vec3.fromValues(0, 0, 1), 0.01, 60);
    expect(small[2]).toBeCloseTo(-3);
  });

  /**
   * @description Tests the CameraFocus.pointDistance function under various input conditions.
   */
  it('keeps about the distance when focusing a point', () => {
    expect(CameraFocus.pointDistance(30)).toBe(30);
    expect(CameraFocus.pointDistance(2)).toBe(8);
    expect(CameraFocus.pointDistance(500)).toBe(80);
    expect(CameraFocus.pointDistance(NaN)).toBe(20);
  });
});