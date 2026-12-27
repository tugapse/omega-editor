import { quat, vec3 } from 'gl-matrix';
import { Camera, CanvasViewport } from 'omega-game-engine';
import { ViewDepth } from './view-depth';

/** Closest the camera can orbit to its focus point (m). */
const MIN_DISTANCE = 0.25;
/** Maximum vertical pitch angle (degrees) to avoid flipping over the poles. */
const MAX_PITCH = 89;
/** A notch of the wheel leaves this part of the orbit distance. */
const NOTCH_FACTOR = 0.85;
/** A notch, in the pixels, lines and pages that a wheel event can count in. */
const NOTCH_SIZE = [100, 3, 1];
/** The time in which most of a zoom notch is done (s). */
const SMOOTH_TIME = 0.06;
/** Threshold (degrees) below which rotation smoothing snaps to the target. */
const SETTLE_EPSILON = 1e-4;

/**
 * Orbits the editor camera around a focus point. When entered, the focus point
 * is placed at the centre of the camera's current view so the camera does not jump.
 */
export class ViewportOrbit {
  private readonly _pivot = vec3.create();
  private _distance = 10;
  private _targetYaw = 0;
  private _targetPitch = 0;
  private _currentYaw = 0;
  private _currentPitch = 0;
  private _pendingZoom = 0;

  /** The world-space point the camera orbits around. */
  get pivot(): vec3 {
    return vec3.clone(this._pivot);
  }

  /** The current distance from the camera to the focus point (m). */
  get distance(): number {
    return this._distance;
  }

  /**
   * Computes the orbit focus point at the centre of the camera's view and
   * synchronises yaw, pitch and distance with the camera's current pose.
   * @param camera The editor camera.
   * @param depth Measures what lies at the centre of the viewport.
   */
  focusFromCenter(camera: Camera, depth: ViewDepth): void {
    camera.refreshMatrices();
    const center = {
      x: CanvasViewport.rendererWidth / 2,
      y: CanvasViewport.rendererHeight / 2,
    };
    const distance = Math.max(MIN_DISTANCE, depth.at(camera, center));
    const forward = vec3.normalize(vec3.create(), camera.transform.forward);
    vec3.scaleAndAdd(this._pivot, camera.transform.worldPosition, forward, distance);
    this._distance = distance;
    this.syncAngles(forward);
    this._pendingZoom = 0;
  }

  /**
   * Sets a specific focus point and distance (for example when framing an entity).
   * @param camera The editor camera.
   * @param pivot The world-space focus point.
   * @param distance Optional distance to keep from the focus point.
   */
  setPivot(camera: Camera, pivot: vec3, distance?: number): void {
    vec3.copy(this._pivot, pivot);
    const d = distance ?? vec3.distance(camera.transform.worldPosition, pivot);
    this._distance = Math.max(MIN_DISTANCE, d);
    this.syncAngles(vec3.normalize(vec3.create(), camera.transform.forward));
    this._pendingZoom = 0;
  }

  /**
   * Translates the focus point by the same delta as a pan or keyboard move,
   * keeping the orbit centre aligned with the viewport.
   */
  shiftPivot(dx: number, dy: number, dz: number): void {
    this._pivot[0] += dx;
    this._pivot[1] += dy;
    this._pivot[2] += dz;
  }

  /** Clears any queued wheel zoom notches. */
  resetZoom(): void {
    this._pendingZoom = 0;
  }

  /**
   * Queues a mouse wheel notch to zoom toward or away from the focus point.
   * @param event The wheel event's amount.
   */
  wheel(event: Pick<WheelEvent, 'deltaY' | 'deltaMode'>): void {
    if (!event.deltaY) return;
    this._pendingZoom -= event.deltaY / (NOTCH_SIZE[event.deltaMode] ?? NOTCH_SIZE[0]);
  }

  /**
   * Applies a frame's share of queued wheel zoom along the orbit radius.
   * @param camera The editor camera.
   * @param elapsed Frame delta time (s).
   * @param speed Multiplies the notches.
   */
  updateZoom(camera: Camera, elapsed: number, speed: number): void {
    if (!this._pendingZoom) return;
    const rest = Math.abs(this._pendingZoom) < 0.005;
    const notches = rest
      ? this._pendingZoom
      : this._pendingZoom * (1 - Math.exp(-elapsed / SMOOTH_TIME));
    this._pendingZoom -= notches;
    const factor = NOTCH_FACTOR ** (notches * speed);
    const maxDistance = Math.max(100, camera.farPlane * 0.9);
    this._distance = Math.min(maxDistance, Math.max(MIN_DISTANCE, this._distance * factor));
    this.applyPose(camera);
  }

  /**
   * Orbits the camera around the focus point based on mouse drag deltas.
   * Only writes to the camera transform when rotating or settling, so external
   * pans or focus animations are never overwritten while idle.
   */
  updateRotation(
    camera: Camera,
    deltaX: number,
    deltaY: number,
    elapsed: number,
    speed: number,
    dampening: number,
  ): void {
    const moving = deltaX !== 0 || deltaY !== 0;
    if (moving) {
      this._targetYaw += -deltaX * speed * elapsed;
      this._targetPitch = Math.max(
        -MAX_PITCH,
        Math.min(MAX_PITCH, this._targetPitch + deltaY * speed * elapsed),
      );
    }

    const yawDiff = this._targetYaw - this._currentYaw;
    const pitchDiff = this._targetPitch - this._currentPitch;
    if (!moving && Math.abs(yawDiff) < SETTLE_EPSILON && Math.abs(pitchDiff) < SETTLE_EPSILON) {
      return;
    }

    const t = Math.max(0, Math.min(1, dampening));
    if (Math.abs(yawDiff) < SETTLE_EPSILON) this._currentYaw = this._targetYaw;
    else this._currentYaw += yawDiff * t;

    if (Math.abs(pitchDiff) < SETTLE_EPSILON) this._currentPitch = this._targetPitch;
    else this._currentPitch += pitchDiff * t;

    this.applyPose(camera);
  }

  /** Extracts yaw and pitch (degrees) from a normalised forward vector. */
  private syncAngles(forward: vec3): void {
    const toDeg = 180 / Math.PI;
    this._targetPitch = Math.max(
      -MAX_PITCH,
      Math.min(MAX_PITCH, Math.asin(Math.max(-1, Math.min(1, -forward[1]))) * toDeg),
    );
    this._targetYaw = Math.atan2(forward[0], forward[2]) * toDeg;
    this._currentPitch = this._targetPitch;
    this._currentYaw = this._targetYaw;
  }

  /** Positions and orients the camera on the orbit sphere around `_pivot`. */
  private applyPose(camera: Camera): void {
    const yawQuat = quat.fromEuler(quat.create(), 0, this._currentYaw, 0);
    const pitchQuat = quat.fromEuler(quat.create(), this._currentPitch, 0, 0);
    const rotation = quat.multiply(quat.create(), yawQuat, pitchQuat);
    const forward = vec3.transformQuat(vec3.create(), vec3.fromValues(0, 0, 1), rotation);
    const position = vec3.scaleAndAdd(vec3.create(), this._pivot, forward, -this._distance);
    camera.transform.setWorldPosition(position[0], position[1], position[2]);
    camera.transform.worldRotationQuat = rotation;
  }
}
