import { Camera, CameraType } from 'omega-game-engine';
import { GIZMO_SCREEN_PIXELS } from './gizmos-behaviour';

/** The size of the gizmos. */
export class GizmoScale {
  /**
   * @function gizmoScreenScale
   * @description Calculates the necessary scaling factor to ensure a 1-unit gizmo appears at a fixed screen size
   * regardless of the entity's distance from the camera.
   * @param {Camera | null | undefined} camera The active camera.
   * @param {ArrayLike<number>} position The world position of the gizmo.
   * @param {number} viewportHeight The height of the rendering viewport in pixels.
   * @returns {number} The calculated screen scale factor.
   */
  static onScreen(
    camera: Camera | null | undefined,
    position: ArrayLike<number>,
    viewportHeight: number,
  ): number {
    if (!camera || viewportHeight <= 0) return 1;
    let worldHeight: number;
    if (camera.cameraType === CameraType.ORTHOGRAPHIC) {
      worldHeight = camera.orthoSize * 2;
    } else {
      const eye = camera.transform.worldPosition;
      const f = camera.transform.forward;
      // The depth along the view (not the straight distance), as the projection uses.
      const depth =
        (position[0] - eye[0]) * f[0] +
        (position[1] - eye[1]) * f[1] +
        (position[2] - eye[2]) * f[2];
      worldHeight =
        2 *
        Math.max(depth, camera.nearPlane) *
        Math.tan((camera.fieldOfView * Math.PI) / 360);
    }
    return Math.max((worldHeight / viewportHeight) * GIZMO_SCREEN_PIXELS, 1e-4);
  }
}
