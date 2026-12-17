import { CameraFlyBehaviour, Mouse, Transform } from 'omega-game-engine';

/**
 * The editor camera's fly controller. In the 2D view the camera keeps facing
 * the XY plane: it never turns, and the look button pans instead (the wheel
 * and W/S zoom, as the engine does for orthographic cameras).
 * @extends CameraFlyBehaviour
 */
export class EditorCameraBehaviour extends CameraFlyBehaviour {
  /** True in the viewport's 2D mode. */
  public locked2D = false;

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
   * Updates pan velocity, modifying behavior based on the 2D lock state and mouse button states.
   * @param ellapsed The elapsed time since the last update.
   */
  protected override updatePanVelocity(ellapsed: number): void {
    super.updatePanVelocity(ellapsed);
    if (!this.locked2D || this.lookMouseButtons.look === this.lookMouseButtons.pan) return;
    if (Mouse.mouseButtonDown[this.lookMouseButtons.look]) {
      this._upVelocity += (Mouse.mouseMovement.y * this.moveSpeed * ellapsed) / 2;
      this._strafeVelocity += (Mouse.mouseMovement.x * this.moveSpeed * ellapsed) / 2;
    }
  }
}