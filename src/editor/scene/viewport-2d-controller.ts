import { vec3 } from 'gl-matrix';
import { Camera, CameraType } from 'omega-game-engine';
import { EditorCameraBehaviour } from '../behaviours/scene-editor/editor-camera-behaviour';
import { orthoSizeFor, orthoSizeToFrame, standOffFor, VIEW_2D_FORWARD, view2DPosition, viewPivot } from './viewport-2d';

/** Where the editor camera was and looked in 3D, to go back to it. */
interface Pose3D {
  position: vec3;
  forward: vec3;
}

/**
 * Switches the editor's own camera between the 3D view (perspective, free
 * look) and the 2D view (orthographic, facing the XY plane, no turning).
 * Scene cameras are never touched.
 * @class
 */
export class Viewport2DController {
  private pose3D: Pose3D | null = null;
  private _active = false;

  /**
   * @param camera A function that returns the camera instance being controlled.
   * @param place A function used to set the camera's position and forward direction.
   */
  constructor(
    private readonly camera: () => Camera,
    private readonly place: (position: vec3, forward: vec3) => void,
  ) {}

  /**
   * @returns True if the controller is currently in 2D view mode.
   */
  get active(): boolean {
    return this._active;
  }

  /**
   * @returns The 3D pose the camera should return to if it is currently in 2D view mode.
   */
  get returnPose(): Pose3D | null {
    return this._active ? this.pose3D : null;
  }

  /**
   * Enters the 2D view looking at what the 3D view looked at, as big as it was.
   * This saves the current 3D state to allow for a return.
   */
  enter(): void {
    if (this._active) return;
    const camera = this.camera();
    const position = vec3.clone(camera.transform.worldPosition);
    const forward = vec3.clone(camera.transform.forward);
    this.pose3D = { position, forward };
    const pivot = viewPivot(position, forward);
    camera.orthoSize = orthoSizeFor(vec3.distance(position, pivot), camera.fieldOfView);
    this._active = true;
    this.setProjection(CameraType.ORTHOGRAPHIC);
    this.place(view2DPosition(pivot, this.standOff()), VIEW_2D_FORWARD);
  }

  /**
   * Back to the 3D view where it was left.
   * Restores the camera to the saved 3D pose.
   */
  exit(): void {
    if (!this._active) return;
    this._active = false;
    this.setProjection(CameraType.PERSPECTIVE);
    const pose = this.pose3D;
    this.pose3D = null;
    if (pose) this.place(pose.position, pose.forward);
  }

  /**
   * A 3D view to show (a saved scene view, a framing): in 2D it becomes the
   * pose to return to, and the 2D camera moves over what it looks at.
   * @param position The 3D position to frame.
   * @param forward The 3D forward direction to frame.
   * @returns The resulting Pose3D representing the 2D view parameters.
   */
  adaptView(position: vec3, forward: vec3): Pose3D {
    if (!this._active) return { position, forward };
    this.pose3D = { position: vec3.clone(position), forward: vec3.clone(forward) };
    return { position: view2DPosition(viewPivot(position, forward), this.standOff()), forward: VIEW_2D_FORWARD };
  }

  /**
   * Where the 2D camera goes to frame a point, sizing the view for `radius` (when given).
   * @param target The world position to center the view on.
   * @param radius Optional radius defining the size of the view frame.
   * @returns The calculated world position for the 2D camera.
   */
  framePoint(target: vec3, radius?: number): vec3 {
    const camera = this.camera();
    if (radius !== undefined) {
      camera.orthoSize = orthoSizeToFrame(radius);
      camera.updateProjectionMatrix();
    }
    return view2DPosition(target, this.standOff(radius));
  }

  /**
   * In front of the pivot by the content's depth: `radius`, or what the view shows across.
   * @param radius Optional radius to calculate stand-off distance from.
   * @returns The calculated stand-off distance.
   */
  private standOff(radius?: number): number {
    const camera = this.camera();
    return standOffFor(radius ?? camera.orthoSize * Math.max(1, camera.aspectRatio), camera.farPlane);
  }

  /**
   * Sets the camera's projection type and updates associated behaviors.
   * @param type The desired CameraType (ORTHOGRAPHIC or PERSPECTIVE).
   */
  private setProjection(type: CameraType): void {
    const camera = this.camera();
    camera.cameraType = type;
    camera.updateProjectionMatrix();
    const fly = camera.getBehaviour(EditorCameraBehaviour);
    if (fly) fly.locked2D = type === CameraType.ORTHOGRAPHIC;
  }
}