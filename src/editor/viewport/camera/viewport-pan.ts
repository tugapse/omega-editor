import { vec3 } from 'gl-matrix';
import { Camera, CameraType } from 'omega-game-engine';
import { Raycast } from '../scene-editor/raycast';
import { ViewDepth, ViewPixel } from './view-depth';

/**
 * Pans the editor camera by holding the scene: what was under the mouse when
 * the button went down stays under it. No speed and no inertia.
 */
export class ViewportPan {
  private last: ViewPixel | null = null;
  private held = 1;

  /**
   * @param depth Tells how far is what is grabbed.
   */
  constructor(private readonly depth: ViewDepth) {}

  /** Lets go of the scene. */
  end(): void {
    this.last = null;
  }

  /**
   * Moves the camera for where the mouse is. The first call grabs.
   * @param camera The camera to move.
   * @param mouse The mouse's pixel in the viewport.
   */
  update(camera: Camera, mouse: Readonly<ViewPixel>): void {
    // The matrices are the last frame's, and the camera can have moved since.
    camera.refreshMatrices();
    const from = this.last;
    this.last = { x: mouse.x, y: mouse.y };
    if (!from) {
      // Every depth moves the same in an orthographic view.
      this.held = camera.cameraType === CameraType.ORTHOGRAPHIC ? 1 : this.depth.at(camera, mouse);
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
  private onPlane(camera: Camera, pixel: Readonly<ViewPixel>): vec3 | null {
    const view = Raycast.viewDirection(camera);
    const center = vec3.scaleAndAdd(vec3.create(), camera.transform.worldPosition, view, this.held);
    const origin = Raycast.screenPointToRayOrigin(camera, pixel);
    return Raycast.intersectRayWithPlane(origin, Raycast.screenPointToRay(camera, pixel), center, view);
  }
}
