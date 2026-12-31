import { mat4, vec3, vec4 } from 'gl-matrix';
import { GizmoBuffer, GizmoRows } from 'omega-game-engine';

/** Where rows of a buffer start and end. */
export type RowRange = readonly [from: number, to: number];

/** What something draws as gizmos, as rows of a buffer. */
export interface GizmoRange {
  lines: RowRange;
  vertices: RowRange;
}

/** From where the gizmos are seen. */
export interface GizmoPickView {
  viewProjection: mat4;
  /** Where the camera is, or the way it looks when it has no perspective: the lines face it. */
  eye: vec3 | null;
  forward: vec3;
  /** The height of the view, in pixels. */
  height: number;
  /** What the projection makes of a metre upwards. */
  scale: number;
}

/** How wide a line is to click on, in pixels: it is drawn thinner. */
export const PICK_LINE_WIDTH = 10;
/** Nearer than this to the camera's plane, a line has no size on the screen. */
const NEAR = 0.05;

/** The triangles that stand for gizmos when a click looks for them: lines get wide enough to be hit. */
export class GizmoPickMesh {
  /** @returns The corners, three numbers each, in the world. */
  static of(buffer: GizmoBuffer, range: GizmoRange, view: GizmoPickView): Float32Array {
    const out: number[] = [];
    GizmoPickMesh.solids(buffer.vertices, range.vertices, out);
    GizmoPickMesh.lines(buffer.lines, range.lines, view, out);
    return new Float32Array(out);
  }

  private static solids({ data, floats }: GizmoRows, [from, to]: RowRange, out: number[]): void {
    for (let row = from; row < to; row++) out.push(data[row * floats], data[row * floats + 1], data[row * floats + 2]);
  }

  private static lines({ data, floats }: GizmoRows, [from, to]: RowRange, view: GizmoPickView, out: number[]): void {
    const a = vec3.create(), b = vec3.create(), side = vec3.create(), way = vec3.create();
    for (let row = from; row < to; row++) {
      const at = row * floats;
      vec3.set(a, data[at], data[at + 1], data[at + 2]);
      vec3.set(b, data[at + 3], data[at + 4], data[at + 5]);
      if (!GizmoPickMesh.cutBehind(a, b, view)) continue;
      if (view.eye) vec3.subtract(way, a, view.eye);
      else vec3.copy(way, view.forward);
      vec3.cross(side, vec3.subtract(side, b, a), way);
      // One that goes straight away from the eye is a dot.
      if (vec3.length(side) < 1e-6) continue;
      vec3.normalize(side, side);
      const wideA = GizmoPickMesh.halfWidth(a, view), wideB = GizmoPickMesh.halfWidth(b, view);
      const corner = (p: vec3, by: number) => out.push(p[0] + side[0] * by, p[1] + side[1] * by, p[2] + side[2] * by);
      corner(a, -wideA); corner(a, wideA); corner(b, -wideB);
      corner(b, -wideB); corner(a, wideA); corner(b, wideB);
    }
  }

  /** Leaves only what is in front of the camera. False when nothing is. */
  private static cutBehind(a: vec3, b: vec3, view: GizmoPickView): boolean {
    const da = GizmoPickMesh.depth(a, view), db = GizmoPickMesh.depth(b, view);
    if (da < NEAR && db < NEAR) return false;
    if (da < NEAR) vec3.lerp(a, a, b, (NEAR - da) / (db - da));
    else if (db < NEAR) vec3.lerp(b, b, a, (NEAR - db) / (da - db));
    return true;
  }

  /** Metres that half the width takes at a place. */
  private static halfWidth(p: vec3, view: GizmoPickView): number {
    return (GizmoPickMesh.depth(p, view) * PICK_LINE_WIDTH) / (view.height * view.scale);
  }

  /** What a place is divided by on the screen: its distance, or 1 without perspective. */
  private static depth(p: vec3, view: GizmoPickView): number {
    return vec4.transformMat4(vec4.create(), [p[0], p[1], p[2], 1], view.viewProjection)[3];
  }
}
