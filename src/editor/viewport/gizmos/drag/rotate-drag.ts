import { quat, vec3 } from 'gl-matrix';
import { Transform } from 'omega-game-engine';
import { TransformSpace } from '../../scene-editor/transform-space.enum';
import { AxisIndex, GizmoAxes } from './gizmo-axes';
import { GizmoDrag } from './gizmo-drag';
import { GizmoSnap } from './gizmo-snap';
import { GizmoView, ScreenPoint } from './gizmo-view';

/** The ring's radius, in gizmo units. */
export const ROTATE_RING_RADIUS = 1.2;
/** The points of the ring that are tried to find the one pressed. */
const RING_POINTS = 90;
/** A tangent drawn shorter than this (in pixels) points at the camera. */
const SHORTEST_TANGENT = 20;
/** Pixels that a point on the ring's far side loses by, since the near side covers it. */
const FAR_SIDE_PENALTY = 10;

/**
 * Turns an entity around an axis: half a viewport along the ring, from where it
 * was pressed, is half a turn.
 */
export class RotateDrag extends GizmoDrag {
  private readonly start: quat;
  /** The axis in the entity's own space, so a parent's rotation does not matter. */
  private readonly localAxis: vec3;
  private readonly direction: ScreenPoint;

  /**
   * @param transform The transform being turned.
   * @param pressed The pixel where the ring was pressed.
   * @param view The view when it was pressed.
   * @param space The space the gizmo works in.
   * @param axis The axis.
   */
  constructor(
    transform: Transform,
    pressed: ScreenPoint,
    view: GizmoView,
    space: TransformSpace,
    axis: AxisIndex,
  ) {
    super(transform, pressed);
    this.start = quat.clone(transform.localRotationQuat);
    const worldAxis = GizmoAxes.world(transform, space, axis);
    const toLocal = quat.invert(quat.create(), transform.worldRotationQuat);
    this.localAxis = vec3.transformQuat(vec3.create(), worldAxis, toLocal);
    this.direction = RotateDrag.tangent(view, transform.worldPosition, worldAxis, pressed);
  }

  /** @inheritdoc */
  override moveTo(view: GizmoView, mouse: ScreenPoint, snap?: GizmoSnap | null): void {
    const free = this.halfViewports(view, mouse, this.direction) * Math.PI;
    const angle = snap?.angle(free) ?? free;
    const turn = quat.setAxisAngle(quat.create(), this.localAxis, angle);
    const rotation = quat.multiply(quat.create(), this.start, turn);
    this.transform.setLocalRotationQuat(quat.normalize(rotation, rotation));
    this.transform.updateMatrices();
  }

  /** The way the ring turns on the screen, at its point nearest to a pixel. */
  private static tangent(
    view: GizmoView,
    center: vec3,
    axis: vec3,
    pressed: ScreenPoint,
  ): ScreenPoint {
    const radius = view.gizmoSize(center) * ROTATE_RING_RADIUS;
    const side = vec3.cross(vec3.create(), axis, Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]);
    vec3.normalize(side, side);
    const other = vec3.cross(vec3.create(), axis, side);
    let nearest = Infinity;
    let best: ScreenPoint | null = null;
    for (let i = 0; i < RING_POINTS; i++) {
      const angle = (i / RING_POINTS) * 2 * Math.PI;
      const out = vec3.scale(vec3.create(), side, Math.cos(angle));
      vec3.scaleAndAdd(out, out, other, Math.sin(angle));
      const point = vec3.scaleAndAdd(vec3.create(), center, out, radius);
      const pixel = view.toScreen(point);
      const direction = GizmoDrag.unit(
        view.screenDirection(point, vec3.cross(vec3.create(), axis, out)),
        SHORTEST_TANGENT,
      );
      if (!pixel || !direction) continue;
      const penalty = view.depth(point) > view.depth(center) ? FAR_SIDE_PENALTY : 0;
      const distance = Math.hypot(pixel.x - pressed.x, pixel.y - pressed.y) + penalty;
      if (distance >= nearest) continue;
      nearest = distance;
      best = direction;
    }
    return best ?? { x: 1, y: 0 };
  }
}
