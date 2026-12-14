import { mat4, vec3, vec4 } from 'gl-matrix';
import { Camera, CameraType, CanvasViewport, Mouse } from 'omega-game-engine';

/**
 * @class Raycast
 * @description Provides static utility methods for performing raycasting calculations
 * within the game engine context, such as converting screen coordinates to world-space rays
 * and calculating intersections with geometric planes.
 */
export class Raycast {
  /**
   * The direction of the ray under a screen point. Perspective: from the
   * camera through the point. Orthographic: the view direction (every ray is
   * parallel; see screenPointToRayOrigin for where each starts).
   * @param {Camera} camera The camera object defining the view.
   * @param {{ webgl: WebGL2RenderingContext }} game The game context containing WebGL resources.
   * @param {{ x: number; y: number }} [position=Mouse.mousePosition] The screen coordinates to cast the ray from.
   * @returns {vec3} The normalized direction vector of the ray in world space.
   */
  public static screenPointToRay(
    camera: Camera,
    game: { webgl: WebGL2RenderingContext },
    position: { x: number; y: number } = Mouse.mousePosition,
  ): vec3 {
    if (camera.cameraType === CameraType.ORTHOGRAPHIC) return Raycast.viewDirection(camera);
    const { x, y } = Raycast.toNdc(position);

    const clipCoords = vec4.fromValues(x, y, -1.0, 1.0);

    const invProj = mat4.create();
    mat4.invert(invProj, camera.projectionMatrix);
    const eyeCoords = vec4.create();
    vec4.transformMat4(eyeCoords, clipCoords, invProj);
    eyeCoords[2] = -1.0;
    eyeCoords[3] = 0.0;

    const invView = mat4.create();
    mat4.invert(invView, camera.viewMatrix);
    const worldCoords = vec4.create();
    vec4.transformMat4(worldCoords, eyeCoords, invView);

    const ray = vec3.fromValues(worldCoords[0], worldCoords[1], worldCoords[2]);
    vec3.normalize(ray, ray);

    return ray;
  }

  /**
   * Where the ray under a screen point starts: the camera, or the near plane point for orthographic cameras.
   * @param {Camera} camera The camera object defining the view.
   * @param {{ x: number; y: number }} [position=Mouse.mousePosition] The screen coordinates to determine the ray origin from.
   * @returns {vec3} The starting point of the ray in world space.
   */
  public static screenPointToRayOrigin(
    camera: Camera,
    position: { x: number; y: number } = Mouse.mousePosition,
  ): vec3 {
    if (camera.cameraType !== CameraType.ORTHOGRAPHIC) return vec3.clone(camera.transform.worldPosition);
    const { x, y } = Raycast.toNdc(position);
    const inverse = mat4.create();
    mat4.multiply(inverse, camera.projectionMatrix, camera.viewMatrix);
    mat4.invert(inverse, inverse);
    const p = vec4.transformMat4(vec4.create(), vec4.fromValues(x, y, -1, 1), inverse);
    return vec3.fromValues(p[0] / p[3], p[1] / p[3], p[2] / p[3]);
  }

  /**
   * The direction the camera looks (its view's -Z, in world space).
   * @param {Camera} camera The camera object.
   * @returns {vec3} The normalized direction vector the camera is facing in world space.
   */
  public static viewDirection(camera: Camera): vec3 {
    const invView = mat4.create();
    mat4.invert(invView, camera.viewMatrix);
    const d = vec4.transformMat4(vec4.create(), vec4.fromValues(0, 0, -1, 0), invView);
    return vec3.normalize(vec3.create(), vec3.fromValues(d[0], d[1], d[2]));
  }

  /**
   * Converts screen pixel coordinates to Normalized Device Coordinates (NDC).
   * @param {{ x: number; y: number }} position The screen coordinates.
   * @returns {{ x: number; y: number }} The coordinates in NDC space (-1 to 1).
   * @private
   */
  private static toNdc(position: { x: number; y: number }): { x: number; y: number } {
    return {
      x: (position.x / CanvasViewport.rendererWidth) * 2 - 1,
      y: 1 - (position.y / CanvasViewport.rendererHeight) * 2,
    };
  }

  /**
   * Calculates the intersection point between a ray and an infinite plane.
   * @param {vec3} rayOrigin The starting point of the ray.
   * @param {vec3} rayDirection The direction vector of the ray.
   * @param {vec3} planeOrigin A point lying on the plane.
   * @param {vec3} planeNormal The normal vector defining the plane's orientation.
   * @returns {vec3 | null} The intersection point if it exists, otherwise null.
   */
  public static intersectRayWithPlane(
    rayOrigin: vec3,
    rayDirection: vec3,
    planeOrigin: vec3,
    planeNormal: vec3,
  ): vec3 | null {
    const denominator = vec3.dot(rayDirection, planeNormal);
    if (Math.abs(denominator) > 0.0001) {
      const t =
        vec3.dot(
          vec3.subtract(vec3.create(), planeOrigin, rayOrigin),
          planeNormal,
        ) / denominator;
      const intersectionPoint = vec3.scaleAndAdd(
        vec3.create(),
        rayOrigin,
        rayDirection,
        t,
      );
      return intersectionPoint;
    }
    return null;
  }
}