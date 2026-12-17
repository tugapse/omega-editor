import { vec3 } from 'gl-matrix';
import { Camera, CameraType, Scene } from 'omega-game-engine';
import { SceneRaycast } from '@editor/assets/explorer/scene-raycast';
import { Raycast } from '../scene-editor/raycast';

/** How far in front of the camera the pan grabs when there is nothing there (m). */
const AIR_DEPTH = 20;
const NEAREST_DEPTH = 0.5;
/**
 * The farthest it grabs: this, or this many times the camera's height. Near
 * the horizon a pixel is hundreds of metres, and the view would shoot away.
 */
const FARTHEST_DEPTH = 50;
const FARTHEST_HEIGHTS = 4;

interface Pixel {
  x: number;
  y: number;
}

/**
 * Pans the editor camera by holding the scene: what was under the mouse when
 * the button went down stays under it. No speed and no inertia.
 */
export class ViewportPan {
  private last: Pixel | null = null;
  private depth = AIR_DEPTH;

  /**
   * @param scene Gives the scene in the viewport, to know how far is what is grabbed.
   */
  constructor(private readonly scene: () => Scene | null | undefined) {}

  /** Lets go of the scene. */
  end(): void {
    this.last = null;
  }

  /**
   * Moves the camera for where the mouse is. The first call grabs.
   * @param camera The camera to move.
   * @param mouse The mouse's pixel in the viewport.
   */
  update(camera: Camera, mouse: Readonly<Pixel>): void {
    // The matrices are the last frame's, and the camera can have moved since.
    camera.refreshMatrices();
    const from = this.last;
    this.last = { x: mouse.x, y: mouse.y };
    if (!from) {
      this.depth = this.depthAt(camera, mouse);
      return;
    }
    if (from.x === mouse.x && from.y === mouse.y) return;
    const a = this.onPlane(camera, from);
    const b = this.onPlane(camera, mouse);
    if (!a || !b) return;
    const p = vec3.add(vec3.create(), camera.transform.worldPosition, vec3.sub(a, a, b));
    camera.transform.setWorldPosition(p[0], p[1], p[2]);
  }

  /** The point under a pixel, on the plane that faces the camera at the depth grabbed. */
  private onPlane(camera: Camera, pixel: Readonly<Pixel>): vec3 | null {
    const view = Raycast.viewDirection(camera);
    const center = vec3.scaleAndAdd(vec3.create(), camera.transform.worldPosition, view, this.depth);
    const origin = Raycast.screenPointToRayOrigin(camera, pixel);
    return Raycast.intersectRayWithPlane(origin, Raycast.screenPointToRay(camera, pixel), center, view);
  }

  /** How far along the view is what a pixel shows. */
  private depthAt(camera: Camera, pixel: Readonly<Pixel>): number {
    // Every depth moves the same in an orthographic view.
    if (camera.cameraType === CameraType.ORTHOGRAPHIC) return AIR_DEPTH;
    const eye = camera.transform.worldPosition;
    const ray = Raycast.screenPointToRay(camera, pixel);
    const scene = this.scene();
    const hit = scene && SceneRaycast.scene(scene, eye, ray)?.point;
    const toGround = ray[1] ? -eye[1] / ray[1] : -1;
    const distance = hit ? vec3.distance(eye, hit) : toGround > 0 ? toGround : AIR_DEPTH;
    const depth = distance * vec3.dot(ray, Raycast.viewDirection(camera));
    const farthest = Math.max(FARTHEST_DEPTH, Math.abs(eye[1]) * FARTHEST_HEIGHTS);
    return Math.min(Math.max(depth, NEAREST_DEPTH), farthest);
  }
}
