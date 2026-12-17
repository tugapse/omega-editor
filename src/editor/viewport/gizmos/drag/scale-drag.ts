import { vec3 } from 'gl-matrix';
import { Transform } from 'omega-game-engine';
import { TransformSpace } from '../../scene-editor/transform-space.enum';
import { AxisIndex, GizmoAxes } from './gizmo-axes';
import { GizmoDrag } from './gizmo-drag';
import { GizmoSnap } from './gizmo-snap';
import { GizmoView, ScreenPoint } from './gizmo-view';

/** Scales an entity along an axis: half a viewport outwards doubles it, inwards halves it. */
export class ScaleDrag extends GizmoDrag {
  private readonly start: vec3;
  private readonly direction: ScreenPoint;

  /**
   * @param transform The transform being scaled.
   * @param pressed The pixel where the handle was pressed.
   * @param view The view when it was pressed.
   * @param space The space the gizmo works in.
   * @param axis The axis.
   */
  constructor(
    transform: Transform,
    pressed: ScreenPoint,
    view: GizmoView,
    space: TransformSpace,
    private readonly axis: AxisIndex,
  ) {
    super(transform, pressed);
    this.start = vec3.clone(transform.localScale);
    const drawn = view.screenDirection(
      transform.worldPosition,
      GizmoAxes.world(transform, space, axis),
    );
    // An axis that points at the camera has no direction on screen: up grows.
    this.direction = GizmoDrag.unit(drawn, 1) ?? { x: 0, y: -1 };
  }

  /** @inheritdoc */
  override moveTo(view: GizmoView, mouse: ScreenPoint, snap?: GizmoSnap | null): void {
    const scale = vec3.clone(this.start);
    const factor = 2 ** this.halfViewports(view, mouse, this.direction);
    scale[this.axis] *= snap?.factor(factor) ?? factor;
    this.transform.setLocalScale(scale[0], scale[1], scale[2]);
  }
}
