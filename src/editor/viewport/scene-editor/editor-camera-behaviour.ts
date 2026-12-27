import { vec3 } from 'gl-matrix';
import { Camera, CameraFlyBehaviour, Keybord, Mouse, Pointer, Scene, Transform } from 'omega-game-engine';
import { ViewDepth, ViewPixel } from '../camera/view-depth';
import { ViewportOrbit } from '../camera/viewport-orbit';
import { ViewportPan } from '../camera/viewport-pan';
import { ViewportZoom } from '../camera/viewport-zoom';

/**
 * The editor camera's fly and orbit controller. In the 2D view the camera keeps
 * facing the XY plane: it never turns, and the look button pans instead (W/S
 * zoom, as the engine does for orthographic cameras).
 * @extends CameraFlyBehaviour
 */
export class EditorCameraBehaviour extends CameraFlyBehaviour {
  /** True in the viewport's 2D mode. */
  public locked2D = false;

  /** The wheel's zoom in fly and 2D modes. */
  public readonly zoom: ViewportZoom;
  /** Orbit state used when orbit mode is active. */
  public readonly orbit = new ViewportOrbit();
  private readonly depth: ViewDepth;
  private readonly pan: ViewportPan;
  private _orbitMode = false;

  /**
   * @param scene Gives the scene in the viewport.
   */
  constructor(scene: () => Scene | null | undefined = () => null) {
    super();
    this.depth = new ViewDepth(scene);
    this.pan = new ViewportPan(this.depth);
    this.zoom = new ViewportZoom(this.depth);
  }

  /** True when the camera orbits around its focus point instead of flying freely. */
  get orbitMode(): boolean {
    return this._orbitMode;
  }

  /**
   * Switches between fly and orbit camera modes. Entering orbit places the
   * focus point at the centre of the camera's current view.
   */
  setOrbitMode(on: boolean): void {
    if (this._orbitMode === on) return;
    this._orbitMode = on;
    this._forwardVelocity = 0;
    this._strafeVelocity = 0;
    this._upVelocity = 0;
    if (on) {
      if (this.parent instanceof Camera) this.orbit.focusFromCenter(this.parent, this.depth);
    } else {
      this.orbit.resetZoom();
      this.initialize();
    }
  }

  /**
   * Feeds a viewport wheel event to either orbit zoom or fly/2D zoom.
   */
  wheel(event: Pick<WheelEvent, 'deltaY' | 'deltaMode'>, pixel: ViewPixel): void {
    if (this._orbitMode && !this.locked2D) this.orbit.wheel(event);
    else this.zoom.wheel(event, pixel);
  }

  override initialize(): boolean {
    const ok = super.initialize();
    if (this._orbitMode && this.parent instanceof Camera) {
      this.orbit.focusFromCenter(this.parent, this.depth);
    }
    return ok;
  }

  /**
   * Zooms by what the wheel turned, in place of the engine's speed in metres.
   * @param ellapsed The elapsed time since the last update.
   */
  protected override updateScrollVelocity(ellapsed: number): void {
    if (!(this.parent instanceof Camera)) return;
    if (this._orbitMode && !this.locked2D) this.orbit.updateZoom(this.parent, ellapsed, this.scrollSpeed);
    else this.zoom.update(this.parent, ellapsed, this.scrollSpeed);
  }

  /**
   * Applies keyboard movement, keeping the orbit focus aligned when in orbit mode.
   */
  protected override applyMovementVelocity(transform: Transform, ellapsed: number): void {
    const before = this._orbitMode && !this.locked2D ? vec3.clone(transform.worldPosition) : null;
    super.applyMovementVelocity(transform, ellapsed);
    if (!before) return;
    const after = transform.worldPosition;
    const dx = after[0] - before[0];
    const dy = after[1] - before[1];
    const dz = after[2] - before[2];
    if (dx || dy || dz) this.orbit.shiftPivot(dx, dy, dz);
  }

  /**
   * Applies rotation velocity to the transform, respecting 2D lock and orbit mode.
   * @param transform The transform to apply rotation to.
   * @param ellapsed The elapsed time since the last update.
   */
  protected override applyRotationVelocity(transform: Transform, ellapsed: number): void {
    if (this.locked2D) return;
    if (this._orbitMode && this.parent instanceof Camera) {
      const { look } = this.lookMouseButtons;
      const orbiting = Mouse.mouseButtonDown[look] && !Keybord.keyDown[this.moveKeys.boost];
      this.orbit.updateRotation(
        this.parent,
        orbiting ? Mouse.mouseMovement.x : 0,
        orbiting ? Mouse.mouseMovement.y : 0,
        ellapsed,
        this.rotationSpeed,
        this.rotationDampening,
      );
      return;
    }
    super.applyRotationVelocity(transform, ellapsed);
  }

  /**
   * Pans with the mouse: the scene follows it, in place of the engine's speed
   * that builds up and slides on. In orbit mode, panning also shifts the orbit
   * focus point and can be triggered with the pan button or Shift + look button.
   */
  protected override updatePanVelocity(): void {
    const camera = this.parent;
    const { look, pan } = this.lookMouseButtons;
    const held =
      Mouse.mouseButtonDown[pan] ||
      (this.locked2D && Mouse.mouseButtonDown[look]) ||
      (this._orbitMode && !this.locked2D && Keybord.keyDown[this.moveKeys.boost] && Mouse.mouseButtonDown[look]);
    if (!held || !(camera instanceof Camera)) return this.pan.end();
    const before = this._orbitMode && !this.locked2D ? vec3.clone(camera.transform.worldPosition) : null;
    // The pointer is captured, so it goes on outside the viewport.
    this.pan.update(camera, Pointer.primary ?? Mouse.mousePosition);
    if (!before) return;
    const after = camera.transform.worldPosition;
    const dx = after[0] - before[0];
    const dy = after[1] - before[1];
    const dz = after[2] - before[2];
    if (dx || dy || dz) this.orbit.shiftPivot(dx, dy, dz);
  }
}
