import { vec3 } from 'gl-matrix';

/** The 2D view looks down -Z at the XY plane, like Unity's 2D Scene view. */
export const VIEW_2D_FORWARD = vec3.fromValues(0, 0, -1);

/** The least distance the 2D camera stands in front of what it looks at. */
export const VIEW_2D_STAND_OFF = 100;

/** Pivot distance used when the 3D view does not look at the XY plane. */
const DEFAULT_PIVOT_DISTANCE = 10;
const MAX_PIVOT_DISTANCE = 500;
const MIN_ORTHO_SIZE = 0.5;

/**
 * Where a perspective camera "looks at": the point where its view meets the
 * z = 0 plane, when that is ahead and not too far; otherwise a point a few
 * metres in front of it.
 * @param {vec3} position The camera's position.
 * @param {vec3} forward The direction the camera is looking.
 * @returns {vec3} The calculated pivot point.
 */
export function viewPivot(position: vec3, forward: vec3): vec3 {
  const f = vec3.normalize(vec3.create(), forward);
  let distance = DEFAULT_PIVOT_DISTANCE;
  if (Math.abs(f[2]) > 1e-4) {
    const t = -position[2] / f[2];
    if (t > 0 && t <= MAX_PIVOT_DISTANCE) distance = t;
  }
  return vec3.scaleAndAdd(vec3.create(), position, f, distance);
}

/**
 * The orthographic half-height that shows what a perspective camera with
 * vertical `fieldOfView` (degrees) shows at `distance`.
 * @param {number} distance The distance from the camera to the object.
 * @param {number} fieldOfView The vertical field of view in degrees.
 * @returns {number} The calculated orthographic half-height.
 */
export function orthoSizeFor(distance: number, fieldOfView: number): number {
  const half = (Math.max(fieldOfView, 1) * Math.PI) / 360;
  return Math.max(MIN_ORTHO_SIZE, distance * Math.tan(half));
}

/**
 * How far the 2D camera stands in front of what it looks at. An orthographic
 * view's size does not depend on it: only what is clipped (and fogged) does.
 * Deep enough for content `depth` metres in front of the pivot, at least
 * VIEW_2D_STAND_OFF and at most half the depth range.
 * @param {number} depth The depth of the content.
 * @param {number} farPlane The far clipping plane distance.
 * @returns {number} The calculated stand-off distance.
 */
export function standOffFor(depth: number, farPlane: number): number {
  return Math.max(VIEW_2D_STAND_OFF, Math.min(depth * 1.1, farPlane / 2));
}

/** The 2D camera's position: `standOff` in front of `pivot` along +Z, so it sees the pivot head-on. */
/**
 * Calculates the 2D camera's position based on a pivot point and stand-off distance.
 * @param {vec3} pivot The point the camera is looking at.
 * @param {number} [standOff=VIEW_2D_STAND_OFF] The distance the camera is positioned in front of the pivot.
 * @returns {vec3} The calculated camera position.
 */
export function view2DPosition(pivot: vec3, standOff = VIEW_2D_STAND_OFF): vec3 {
  return vec3.fromValues(pivot[0], pivot[1], pivot[2] + standOff);
}

/** The ortho half-height that frames a sphere of `radius` (with a little margin), or a default. */
/**
 * Calculates the required orthographic half-height to frame a sphere of a given radius.
 * @param {number} radius The radius of the sphere to frame.
 * @returns {number} The calculated orthographic half-height.
 */
export function orthoSizeToFrame(radius: number): number {
  return radius > 0 ? Math.max(MIN_ORTHO_SIZE, radius * 1.2) : 5;
}