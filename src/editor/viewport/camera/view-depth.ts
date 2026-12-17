import { vec3 } from 'gl-matrix';
import { Camera, Scene } from 'omega-game-engine';
import { SceneRaycast } from '@editor/assets/explorer/scene-raycast';
import { Raycast } from '../scene-editor/raycast';

/** A pixel of the viewport, from its top left corner. */
export interface ViewPixel {
  x: number;
  y: number;
}

/** How far the view holds when there is nothing under the mouse (m), or the camera's height when more. */
const AIR_DISTANCE = 20;
const NEAREST_DEPTH = 0.1;
/**
 * The farthest it holds: this, or this many times the camera's height. Near
 * the horizon a pixel is hundreds of metres, and the view would shoot away.
 */
const FARTHEST_DEPTH = 50;
const FARTHEST_HEIGHTS = 4;

/** How far from the camera is what the mouse points at, so the view moves in proportion. */
export class ViewDepth {
  /**
   * @param scene Gives the scene in the viewport.
   */
  constructor(private readonly scene: () => Scene | null | undefined) {}

  /**
   * The depth of what a pixel shows, along the view.
   * @param camera A perspective camera, with its matrices up to date.
   * @param pixel The pixel.
   * @returns The depth, within what is good to move by.
   */
  at(camera: Camera, pixel: Readonly<ViewPixel>): number {
    const eye = camera.transform.worldPosition;
    const height = Math.abs(eye[1]);
    const ray = Raycast.screenPointToRay(camera, pixel);
    const scene = this.scene();
    const hit = scene && SceneRaycast.scene(scene, eye, ray)?.point;
    const toGround = ray[1] ? -eye[1] / ray[1] : -1;
    let distance = Math.max(AIR_DISTANCE, height);
    if (hit) distance = vec3.distance(eye, hit);
    else if (toGround > 0) distance = toGround;
    const depth = distance * vec3.dot(ray, Raycast.viewDirection(camera));
    return Math.min(Math.max(depth, NEAREST_DEPTH), Math.max(FARTHEST_DEPTH, height * FARTHEST_HEIGHTS));
  }
}
