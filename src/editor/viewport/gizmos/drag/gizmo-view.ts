import { vec3, vec4 } from 'gl-matrix';
import { Camera, CanvasViewport } from 'omega-game-engine';
import { Raycast } from '../../scene-editor/raycast';
import { GizmoScale } from '../gizmo-scale';

/** A point of the viewport, in pixels from its top left corner. */
export interface ScreenPoint {
  x: number;
  y: number;
}

/** Goes between the viewport's pixels and the world, as the camera sees it now. */
export class GizmoView {
  constructor(private readonly camera: Camera) {}

  /** The viewport's height in pixels. */
  get height(): number {
    return Math.max(CanvasViewport.rendererHeight, 1);
  }

  /**
   * Where a world point is drawn.
   * @param point The world point.
   * @returns The pixel, or null when the point is behind the camera.
   */
  toScreen(point: vec3): ScreenPoint | null {
    const clip = vec4.fromValues(point[0], point[1], point[2], 1);
    vec4.transformMat4(clip, clip, this.camera.viewMatrix);
    vec4.transformMat4(clip, clip, this.camera.projectionMatrix);
    if (clip[3] <= 1e-6) return null;
    return {
      x: ((clip[0] / clip[3] + 1) / 2) * CanvasViewport.rendererWidth,
      y: ((1 - clip[1] / clip[3]) / 2) * CanvasViewport.rendererHeight,
    };
  }

  /**
   * The size in the world of a gizmo drawn at a point.
   * @param point The world point.
   * @returns The length of the gizmo's unit.
   */
  gizmoSize(point: vec3): number {
    return GizmoScale.onScreen(this.camera, point, this.height);
  }

  /**
   * How a short step along a direction moves on the screen.
   * @param point Where the step starts.
   * @param direction The unit direction, in the world.
   * @returns The movement in pixels for one gizmo unit, or null behind the camera.
   */
  screenDirection(point: vec3, direction: vec3): ScreenPoint | null {
    const step = 0.05;
    const size = this.gizmoSize(point) * step;
    const a = this.toScreen(point);
    const b = this.toScreen(vec3.scaleAndAdd(vec3.create(), point, direction, size));
    return a && b ? { x: (b.x - a.x) / step, y: (b.y - a.y) / step } : null;
  }

  /**
   * Where the ray under a pixel meets a plane in front of the camera.
   * @param pixel The pixel.
   * @param origin A point of the plane.
   * @param normal The plane's normal.
   * @returns The world point, or null when there is none within the view's depth.
   */
  onPlane(pixel: ScreenPoint, origin: vec3, normal: vec3): vec3 | null {
    const start = Raycast.screenPointToRayOrigin(this.camera, pixel);
    const ray = this.ray(pixel);
    const hit = Raycast.intersectRayWithPlane(start, ray, origin, normal);
    return hit && this.inDepth(hit) ? hit : null;
  }

  /**
   * The point of a line that is nearest to the ray under a pixel.
   * @param pixel The pixel.
   * @param origin A point of the line.
   * @param axis The line's unit direction.
   * @returns The world point, or null when there is none within the view's depth.
   */
  onLine(pixel: ScreenPoint, origin: vec3, axis: vec3): vec3 | null {
    const ray = this.ray(pixel);
    const between = vec3.sub(vec3.create(), origin, Raycast.screenPointToRayOrigin(this.camera, pixel));
    const b = vec3.dot(axis, ray);
    const denominator = 1 - b * b;
    if (denominator < 1e-8) return null;
    const t = (b * vec3.dot(ray, between) - vec3.dot(axis, between)) / denominator;
    const hit = vec3.scaleAndAdd(vec3.create(), origin, axis, t);
    return this.inDepth(hit) ? hit : null;
  }

  private ray(pixel: ScreenPoint): vec3 {
    return Raycast.screenPointToRay(this.camera, pixel);
  }

  /**
   * How far a point is in front of the camera, along the view.
   * @param point The world point.
   * @returns The depth; negative behind the camera.
   */
  depth(point: vec3): number {
    return -vec3.transformMat4(vec3.create(), point, this.camera.viewMatrix)[2];
  }

  /** True between the camera and its far plane. */
  private inDepth(point: vec3): boolean {
    return this.toScreen(point) !== null && this.depth(point) < this.camera.farPlane;
  }
}
