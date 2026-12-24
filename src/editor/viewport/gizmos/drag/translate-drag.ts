import { vec3 } from 'gl-matrix';
import { Transform } from 'omega-game-engine';
import { TransformSpace } from '../../scene-editor/transform-space.enum';
import { AxisIndex, GizmoAxes } from './gizmo-axes';
import { GizmoDrag } from './gizmo-drag';
import { GizmoSnap } from './gizmo-snap';
import { GizmoView, ScreenPoint } from './gizmo-view';

/** An axis drawn shorter than this (in pixels) points at the camera. */
const SHORTEST_AXIS = 4;

/** Moves an entity along an axis or a plane, keeping it under the mouse. */
export class TranslateDrag extends GizmoDrag {
  private readonly start: vec3;
  private readonly axes: vec3[];
  /** From the entity's pixel to the one pressed. */
  private readonly grab: ScreenPoint;

  /**
   * @param transform The transform being moved.
   * @param pressed The pixel where the handle was pressed.
   * @param view The view when it was pressed.
   * @param space The space the gizmo works in.
   * @param axes One axis, or the two of a plane.
   * @param adjust Changes the new position before it is used (to snap it to others), when it is not on the grid.
   * @param place Puts the transform at the new position its own way (a hand pulls its arm); false when it does not.
   */
  constructor(
    transform: Transform,
    pressed: ScreenPoint,
    view: GizmoView,
    space: TransformSpace,
    axes: AxisIndex[],
    private readonly adjust: (position: vec3) => void = () => {},
    private readonly place: (position: vec3) => boolean = () => false,
  ) {
    super(transform, pressed);
    this.start = vec3.clone(transform.worldPosition);
    this.axes = axes.map((axis) => GizmoAxes.world(transform, space, axis));
    const origin = view.toScreen(this.start) ?? pressed;
    this.grab = { x: pressed.x - origin.x, y: pressed.y - origin.y };
  }

  /** @inheritdoc */
  override moveTo(view: GizmoView, mouse: ScreenPoint, snap?: GizmoSnap | null): void {
    const target = { x: mouse.x - this.grab.x, y: mouse.y - this.grab.y };
    const free = this.axes.length > 1 ? this.onPlane(view, target) : this.onAxis(view, target);
    // Past the horizon or behind the camera: it stays where it was.
    if (!free) return;
    const position = snap?.position(free, this.start, this.axes) ?? free;
    if (!snap) this.adjust(position);
    if (this.place(position)) return;
    this.transform.setWorldPosition(position[0], position[1], position[2]);
    this.transform.updateMatrices();
  }

  private onPlane(view: GizmoView, target: ScreenPoint): vec3 | null {
    const normal = vec3.cross(vec3.create(), this.axes[0], this.axes[1]);
    return view.onPlane(target, this.start, normal);
  }

  private onAxis(view: GizmoView, target: ScreenPoint): vec3 | null {
    const axis = this.axes[0];
    const origin = view.toScreen(this.start);
    const direction = GizmoDrag.unit(view.screenDirection(this.start, axis), SHORTEST_AXIS);
    if (!origin || !direction) return null;
    // The target, put on the axis as it is drawn: moving across it does nothing.
    const along = (target.x - origin.x) * direction.x + (target.y - origin.y) * direction.y;
    const pixel = { x: origin.x + direction.x * along, y: origin.y + direction.y * along };
    return view.onLine(pixel, this.start, axis);
  }
}
