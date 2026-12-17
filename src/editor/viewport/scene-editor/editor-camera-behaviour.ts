import { Camera, CameraFlyBehaviour, Mouse, Pointer, Scene, Transform } from 'omega-game-engine';
import { ViewDepth } from '../camera/view-depth';
import { ViewportPan } from '../camera/viewport-pan';
import { ViewportZoom } from '../camera/viewport-zoom';

/**
 * The editor camera's fly controller. In the 2D view the camera keeps facing
 * the XY plane: it never turns, and the look button pans instead (W/S zoom,
 * as the engine does for orthographic cameras).
 * @extends CameraFlyBehaviour
 */
export class EditorCameraBehaviour extends CameraFlyBehaviour {
  /** True in the viewport's 2D mode. */
  public locked2D = false;

  /** The wheel's zoom. The viewport's canvas gives it the wheel events. */
  public readonly zoom: ViewportZoom;
  private readonly pan: ViewportPan;

  /**
   * @param scene Gives the scene in the viewport.
   */
  constructor(scene: () => Scene | null | undefined = () => null) {
    super();
    const depth = new ViewDepth(scene);
    this.pan = new ViewportPan(depth);
    this.zoom = new ViewportZoom(depth);
  }

  /**
   * Zooms by what the wheel turned, in place of the engine's speed in metres.
   * @param ellapsed The elapsed time since the last update.
   */
  protected override updateScrollVelocity(ellapsed: number): void {
    if (this.parent instanceof Camera) this.zoom.update(this.parent, ellapsed, this.scrollSpeed);
  }

  /**
   * Applies rotation velocity to the transform, respecting the 2D lock state.
   * @param transform The transform to apply rotation to.
   * @param ellapsed The elapsed time since the last update.
   */
  protected override applyRotationVelocity(transform: Transform, ellapsed: number): void {
    if (this.locked2D) return;
    super.applyRotationVelocity(transform, ellapsed);
  }

  /**
   * Pans with the mouse: the scene follows it, in place of the engine's speed
   * that builds up and slides on.
   */
  protected override updatePanVelocity(): void {
    const camera = this.parent;
    const { look, pan } = this.lookMouseButtons;
    const held = Mouse.mouseButtonDown[pan] || (this.locked2D && Mouse.mouseButtonDown[look]);
    if (!held || !(camera instanceof Camera)) return this.pan.end();
    // The pointer is captured, so it goes on outside the viewport.
    this.pan.update(camera, Pointer.primary ?? Mouse.mousePosition);
  }
}
