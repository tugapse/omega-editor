import { vec3 } from 'gl-matrix';
import { RendererBehaviour, Scene, SceneEntity } from 'omega-game-engine';

/**
 * Distance when the entity draws nothing (an empty, a light, a camera).
 * @type {number}
 */
const EMPTY_DISTANCE = 8;
/**
 * Minimum distance for camera focusing calculations.
 * @type {number}
 */
const MIN_DISTANCE = 3;

/** Where the camera goes to look at an entity. */
export class CameraFocus {
  /**
   * Calculates the effective radius of an entity and its descendants within a scene,
   * considering the entity's position relative to the camera's origin.
   *
   * @param {Scene | null | undefined} scene The scene context.
   * @param {SceneEntity} entity The entity to check the radius for.
   * @returns {number} The calculated maximum radius.
   */
  static radius(scene: Scene | null | undefined, entity: SceneEntity): number {
    const origin = entity.transform.worldPosition;
    const sphere = { center: vec3.create(), radius: 0 };
    let radius = 0;
    for (const e of scene?.objects ?? [entity]) {
      if (!CameraFocus.isUnder(e, entity)) continue;
      const renderer = e.getBehaviour(RendererBehaviour);
      if (!renderer?.worldBounds(sphere)) continue;
      // Around the origin (the camera looks at it), so the whole thing fits.
      radius = Math.max(radius, vec3.distance(origin, sphere.center) + sphere.radius);
    }
    return radius;
  }

  /**
   * Calculates the ideal camera position required to frame a target point
   * without changing the camera's orientation (i.e., keeping the view direction constant).
   *
   * @param {vec3} target The world position the camera should focus on.
   * @param {vec3} forward The current forward direction vector of the camera.
   * @param {number} radius The effective radius of the object being focused on.
   * @param {number} fieldOfView The vertical field of view in degrees.
   * @returns {vec3} The calculated position for the camera.
   */
  static position(target: vec3, forward: vec3, radius: number, fieldOfView: number): vec3 {
    const half = (Math.max(fieldOfView, 10) * Math.PI) / 360;
    const distance = radius > 0 ? Math.max(MIN_DISTANCE, (radius / Math.sin(half)) * 2) : EMPTY_DISTANCE;
    const f = vec3.normalize(vec3.create(), forward);
    return vec3.scaleAndAdd(vec3.create(), target, f, -distance);
  }

  /**
   * Clamps the camera distance to a sensible range (8m to 80m), ensuring it remains finite.
   *
   * @param {number} current The current camera distance.
   * @returns {number} The clamped and validated distance.
   */
  static pointDistance(current: number): number {
    return Math.min(80, Math.max(8, Number.isFinite(current) ? current : 20));
  }

  /**
   * Checks if entity 'e' is a descendant of 'root' or is 'root' itself.
   *
   * @param {SceneEntity} e The entity to check.
   * @param {SceneEntity} root The potential ancestor.
   * @returns {boolean} True if 'e' is under 'root', false otherwise.
   */
  private static isUnder(e: SceneEntity, root: SceneEntity): boolean {
    for (let x: SceneEntity | null | undefined = e; x; x = x.transform.parent?.parentEntity) {
      if (x === root) return true;
    }
    return false;
  }
}

