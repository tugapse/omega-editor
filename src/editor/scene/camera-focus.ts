import { vec3 } from 'gl-matrix';
import { RendererBehaviour, Scene, SceneEntity } from 'omega-game-engine';

/** Distance when the entity draws nothing (an empty, a light, a camera). */
const EMPTY_DISTANCE = 8;
const MIN_DISTANCE = 3;

/** How big what an entity and its children draw is: the radius of a sphere around it, or 0. */
export function entityRadius(scene: Scene | null | undefined, entity: SceneEntity): number {
  const origin = entity.transform.worldPosition;
  const sphere = { center: vec3.create(), radius: 0 };
  let radius = 0;
  for (const e of scene?.objects ?? [entity]) {
    if (!isUnder(e, entity)) continue;
    const renderer = e.getBehaviour(RendererBehaviour);
    if (!renderer?.worldBounds(sphere)) continue;
    // Around the origin (the camera looks at it), so the whole thing fits.
    radius = Math.max(radius, vec3.distance(origin, sphere.center) + sphere.radius);
  }
  return radius;
}

function isUnder(e: SceneEntity, root: SceneEntity): boolean {
  for (let x: SceneEntity | null | undefined = e; x; x = x.transform.parent?.parentEntity) {
    if (x === root) return true;
  }
  return false;
}

/**
 * Where the camera goes to frame `target` (world) without turning: back
 * along its view direction `forward`, far enough for a sphere of `radius`
 * to fit its vertical field of view (degrees).
 */
export function focusPosition(target: vec3, forward: vec3, radius: number, fieldOfView: number): vec3 {
  const half = (Math.max(fieldOfView, 10) * Math.PI) / 360;
  const distance = radius > 0 ? Math.max(MIN_DISTANCE, (radius / Math.sin(half)) * 2) : EMPTY_DISTANCE;
  const f = vec3.normalize(vec3.create(), forward);
  return vec3.scaleAndAdd(vec3.create(), target, f, -distance);
}

/** How far the camera stays from a focused point: about where it was, between 8 and 80 m. */
export function focusPointDistance(current: number): number {
  return Math.min(80, Math.max(8, Number.isFinite(current) ? current : 20));
}
