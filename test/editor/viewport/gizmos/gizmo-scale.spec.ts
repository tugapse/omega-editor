import { Camera } from 'omega-game-engine';
import { GIZMO_SCREEN_PIXELS } from 'src/editor/viewport/gizmos/gizmos-behaviour';
import { GizmoScale } from 'src/editor/viewport/gizmos/gizmo-scale';

/**
 * @description Tests the GizmoScale.onScreen function to ensure it correctly scales
 * gizmo sizes based on camera distance and field of view.
 */
describe('GizmoScale.onScreen', () => {
  /**
   * @description Creates a default Camera instance with a specific field of view and position.
   * @returns {Camera} A configured Camera object.
   */
  function camera(): Camera {
    const c = new Camera();
    c.fieldOfView = 90;
    c.transform.setLocalPosition(0, 0, 0);
    return c;
  }

  /**
   * @description Tests that the calculated scale factor grows proportionally with distance,
   * maintaining a consistent apparent size on screen.
   * @test
   */
  it('grows with the distance, so the size on screen stays the same', () => {
    const c = camera();
    const f = c.transform.forward;
    const near = GizmoScale.onScreen(c, [f[0] * 10, f[1] * 10, f[2] * 10], 1000);
    const far = GizmoScale.onScreen(c, [f[0] * 100, f[1] * 100, f[2] * 100], 1000);
    expect(far / near).toBeCloseTo(10, 5);
    // fov 90 at 10 m: the view is 20 m tall over 1000 px.
    expect(near).toBeCloseTo((20 / 1000) * GIZMO_SCREEN_PIXELS, 5);
  });

  /**
   * @description Tests edge cases where the scale factor should default to 1.
   * @test
   */
  it('is 1 without a camera or a viewport', () => {
    expect(GizmoScale.onScreen(null, [0, 0, 0], 800)).toBe(1);
    expect(GizmoScale.onScreen(camera(), [0, 0, 5], 0)).toBe(1);
  });
});