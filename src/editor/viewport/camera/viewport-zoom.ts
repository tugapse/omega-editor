import { vec3 } from 'gl-matrix';
import { Camera, CameraType } from 'omega-game-engine';
import { Raycast } from '../scene-editor/raycast';
import { ViewDepth, ViewPixel } from './view-depth';

/** A notch of the wheel leaves this part of the distance. */
const NOTCH_FACTOR = 0.85;
/** A notch, in the pixels, lines and pages that a wheel event can count in. */
const NOTCH_SIZE = [100, 3, 1];
/** The time in which most of a notch is done (s). */
const SMOOTH_TIME = 0.06;
/** Closer than this it goes on in steps of this distance, to pass through what it reaches (m). */
const NEAREST = 0.5;
/** A wheel still for this long (ms), or a mouse that moved this much (px), aims again. */
const GESTURE_TIME = 400;
const GESTURE_MOVE = 4;
const SMALLEST_ORTHO = 0.1;

/** What the zoom goes to: a direction from the camera, and how far it is. */
interface Aim {
  pixel: ViewPixel;
  direction: vec3;
  distance: number;
}

/**
 * Zooms the editor camera to what is under the mouse. Every notch goes a part
 * of the way, so it feels the same close to a pebble and far from a mountain,
 * and a notch out undoes a notch in.
 */
export class ViewportZoom {
  /** Notches still to be done, positive to go in. */
  private pending = 0;
  private pixel: ViewPixel = { x: 0, y: 0 };
  private aim: Aim | null = null;
  private lastWheel = -Infinity;

  /**
   * @param depth Tells how far is what the mouse points at.
   */
  constructor(private readonly depth: ViewDepth) {}

  /**
   * Takes a turn of the wheel.
   * @param event The wheel event's amount.
   * @param pixel The mouse's pixel in the viewport.
   * @param now The time (ms).
   */
  wheel(event: Pick<WheelEvent, 'deltaY' | 'deltaMode'>, pixel: ViewPixel, now = performance.now()): void {
    if (!event.deltaY) return;
    const moved = this.aim && Math.hypot(pixel.x - this.aim.pixel.x, pixel.y - this.aim.pixel.y);
    if (now - this.lastWheel > GESTURE_TIME || (moved ?? 0) > GESTURE_MOVE) this.aim = null;
    this.lastWheel = now;
    this.pixel = { x: pixel.x, y: pixel.y };
    this.pending -= event.deltaY / (NOTCH_SIZE[event.deltaMode] ?? NOTCH_SIZE[0]);
  }

  /**
   * Does a frame's part of what the wheel asked for.
   * @param camera The camera to move.
   * @param elapsed The frame's time (s).
   * @param speed Multiplies the notches.
   */
  update(camera: Camera, elapsed: number, speed: number): void {
    if (!this.pending) return;
    const rest = Math.abs(this.pending) < 0.005;
    const notches = rest ? this.pending : this.pending * (1 - Math.exp(-elapsed / SMOOTH_TIME));
    this.pending -= notches;
    const factor = NOTCH_FACTOR ** (notches * speed);
    camera.refreshMatrices();
    if (camera.cameraType === CameraType.ORTHOGRAPHIC) this.zoomFlat(camera, factor);
    else this.approach(camera, factor);
  }

  /** Moves along the line to what is aimed at, which stays under the mouse. */
  private approach(camera: Camera, factor: number): void {
    const aim = (this.aim ??= this.aimAt(camera));
    const step = Math.max(aim.distance, NEAREST) * (1 - factor);
    const { worldPosition } = camera.transform;
    const p = vec3.scaleAndAdd(vec3.create(), worldPosition, aim.direction, step);
    camera.transform.setWorldPosition(p[0], p[1], p[2]);
    aim.distance -= step;
    // It got there: what comes next is whatever is behind.
    if (aim.distance <= 0) this.aim = null;
  }

  private aimAt(camera: Camera): Aim {
    const direction = Raycast.screenPointToRay(camera, this.pixel);
    const depth = this.depth.at(camera, this.pixel);
    const distance = depth / vec3.dot(direction, Raycast.viewDirection(camera));
    return { pixel: this.pixel, direction, distance };
  }

  /** The 2D view: changes its size, and slides so the point under the mouse stays. */
  private zoomFlat(camera: Camera, factor: number): void {
    const before = Raycast.screenPointToRayOrigin(camera, this.pixel);
    camera.orthoSize = Math.max(camera.orthoSize * factor, SMALLEST_ORTHO);
    camera.refreshMatrices();
    const slide = vec3.sub(before, before, Raycast.screenPointToRayOrigin(camera, this.pixel));
    const p = vec3.add(slide, slide, camera.transform.worldPosition);
    camera.transform.setWorldPosition(p[0], p[1], p[2]);
  }
}
