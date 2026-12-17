import { Transform } from 'omega-game-engine';
import { GizmoSnap } from './gizmo-snap';
import { GizmoView, ScreenPoint } from './gizmo-view';

/**
 * A handle being dragged. It always works from where the drag started and from
 * pixels, so the same drag does the same on screen at any distance.
 */
export abstract class GizmoDrag {
  /**
   * @param transform The transform being changed.
   * @param pressed The pixel where the handle was pressed.
   */
  constructor(
    protected readonly transform: Transform,
    protected readonly pressed: Readonly<ScreenPoint>,
  ) {}

  /**
   * Changes the transform for where the mouse is now.
   * @param view The view now (the camera can move during a drag).
   * @param mouse The mouse's pixel.
   * @param snap The steps to go in, or null to go freely.
   */
  abstract moveTo(view: GizmoView, mouse: ScreenPoint, snap?: GizmoSnap | null): void;

  /**
   * The pixels dragged along a direction, as a part of half the viewport's height.
   * @param view The view now.
   * @param mouse The mouse's pixel.
   * @param direction The direction on the screen, of length 1.
   * @returns 1 for half a viewport along the direction, -1 against it.
   */
  protected halfViewports(view: GizmoView, mouse: ScreenPoint, direction: ScreenPoint): number {
    const along =
      (mouse.x - this.pressed.x) * direction.x + (mouse.y - this.pressed.y) * direction.y;
    return along / (view.height / 2);
  }

  /**
   * A direction of length 1.
   * @param v The direction, in pixels.
   * @param shortest Below this length it points too much at the camera to be used.
   * @returns The direction, or null.
   */
  protected static unit(v: ScreenPoint | null, shortest: number): ScreenPoint | null {
    const length = v ? Math.hypot(v.x, v.y) : 0;
    return v && length >= shortest ? { x: v.x / length, y: v.y / length } : null;
  }
}
