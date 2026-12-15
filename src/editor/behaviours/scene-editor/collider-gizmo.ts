import { vec3 } from "gl-matrix";
import {
  ColliderBehaviour,
  ColliderShape,
  SceneEntity,
} from "omega-game-engine";
import { TerrainOverlay } from "../terrain/terrain-overlay";

/**
 * @typedef {Array<[number, number, number]>} Line
 * A sequence of 3D points defining a line or wire.
 */
type Line = [number, number, number][];

/**
 * Draws the colliders of the selected entity (and of the entities under it)
 * as wires over the viewport: boxes, spheres, capsules and cylinders, in green
 * (sensors in yellow), where the physics will see them.
 * @class
 */
export class ColliderGizmo {
  /**
   * @private
   * @type {TerrainOverlay}
   */
  private readonly overlay: TerrainOverlay;
  /**
   * @private
   * @type {SceneEntity | null}
   */
  private target: SceneEntity | null = null;
  /**
   * @private
   * @type {boolean}
   */
  private used = false;

  /**
   * Creates an instance of ColliderGizmo.
   * @param {WebGL2RenderingContext} gl The WebGL2 rendering context.
   */
  constructor(gl: WebGL2RenderingContext) {
    this.overlay = new TerrainOverlay(gl);
  }

  /**
   * Sets the target entity whose colliders should be displayed.
   * @param {SceneEntity | null} entity The entity to target, or null to clear the target.
   */
  setTarget(entity: SceneEntity | null): void {
    this.target = entity;
  }

  /**
   * Updates the gizmo by collecting and drawing the colliders of the target entity and its descendants.
   */
  update(): void {
    const colliders = this.collect();
    if (!colliders.length) {
      if (this.used) {
        this.overlay.begin();
        this.used = false;
      }
      return;
    }
    const ctx = this.overlay.begin();
    if (!ctx) return;
    this.used = true;
    ctx.lineWidth = 1.5 * this.overlay.pixelScale;
    for (const c of colliders) {
      if (!c.parent) continue;
      const m = c.parent.transform.modelMatrix;
      ctx.strokeStyle = c.sensor
        ? "rgba(255, 210, 63, 0.9)"
        : c.active
          ? "rgba(90, 255, 130, 0.9)"
          : "rgba(150, 150, 150, 0.6)";
      const o = c.offset;
      for (const line of shapeLines(c.shape)) {
        ctx.beginPath();
        let started = false;
        for (const p of line) {
          const w = vec3.transformMat4(
            vec3.create(),
            vec3.fromValues(p[0] + o[0], p[1] + o[1], p[2] + o[2]),
            m,
          );
          const s = this.overlay.project(w);
          if (!s) {
            started = false;
            continue;
          }
          if (started) ctx.lineTo(s[0], s[1]);
          else {
            ctx.moveTo(s[0], s[1]);
            started = true;
          }
        }
        ctx.stroke();
      }
    }
  }

  /**
   * The colliders on the target and under it (while it is still in a scene).
   * @returns {ColliderBehaviour[]} An array of ColliderBehaviour instances found.
   * @private
   */
  private collect(): ColliderBehaviour[] {
    const t = this.target;
    if (!t || !t.scene || !t.scene.objects.includes(t)) return [];
    const out: ColliderBehaviour[] = [];
    const walk = (e: SceneEntity) => {
      for (const b of e.behaviours)
        if (b instanceof ColliderBehaviour) out.push(b);
      for (const child of e.transform.children)
        if (child.parentEntity) walk(child.parentEntity);
    };
    walk(t);
    return out;
  }

  /**
   * Cleans up resources used by the gizmo, specifically the terrain overlay.
   */
  destroy(): void {
    this.overlay.destroy();
  }
}

/**
 * A circle around `c` in the plane of axes a and b (0 x, 1 y, 2 z).
 * @param {[number, number, number]} c The center point of the circle.
 * @param {number} a The index of the first axis (0, 1, or 2).
 * @param {number} b The index of the second axis (0, 1, or 2).
 * @param {number} r The radius of the circle.
 * @param {number} [from=0] The starting angle in radians.
 * @param {number} [to=Math.PI * 2] The ending angle in radians.
 * @param {number} [n=32] The number of segments to approximate the circle.
 * @returns {Line} An array of points defining the circle.
 */
function circle(
  c: [number, number, number],
  a: number,
  b: number,
  r: number,
  from = 0,
  to = Math.PI * 2,
  n = 32,
): Line {
  const line: Line = [];
  for (let i = 0; i <= n; i++) {
    const t = from + (to - from) * (i / n);
    const p: [number, number, number] = [c[0], c[1], c[2]];
    p[a] += Math.cos(t) * r;
    p[b] += Math.sin(t) * r;
    line.push(p);
  }
  return line;
}

/**
 * The wires of a shape, in the collider's space (before its offset).
 * @param {ColliderShape} shape The shape definition.
 * @returns {Line[]} An array of lines representing the shape's wireframe.
 */
export function shapeLines(shape: ColliderShape): Line[] {
  switch (shape.type) {
    case "box": {
      const [x, y, z] = shape.halfExtents;
      const c = (
        sx: number,
        sy: number,
        sz: number,
      ): [number, number, number] => [sx * x, sy * y, sz * z];
      return [
        [c(-1, -1, -1), c(1, -1, -1), c(1, -1, 1), c(-1, -1, 1), c(-1, -1, -1)],
        [c(-1, 1, -1), c(1, 1, -1), c(1, 1, 1), c(-1, 1, 1), c(-1, 1, -1)],
        [c(-1, -1, -1), c(-1, 1, -1)],
        [c(1, -1, -1), c(1, 1, -1)],
        [c(1, -1, 1), c(1, 1, 1)],
        [c(-1, -1, 1), c(-1, 1, 1)],
      ];
    }
    case "sphere":
      return [
        circle([0, 0, 0], 0, 2, shape.radius),
        circle([0, 0, 0], 0, 1, shape.radius),
        circle([0, 0, 0], 2, 1, shape.radius),
      ];
    case "capsule": {
      const { radius: r, halfHeight: h } = shape;
      return [
        circle([0, h, 0], 0, 2, r),
        circle([0, -h, 0], 0, 2, r),
        [
          [r, -h, 0],
          [r, h, 0],
        ],
        [
          [-r, -h, 0],
          [-r, h, 0],
        ],
        [
          [0, -h, r],
          [0, h, r],
        ],
        [
          [0, -h, -r],
          [0, h, -r],
        ],
        circle([0, h, 0], 0, 1, r, 0, Math.PI, 16),
        circle([0, -h, 0], 0, 1, r, Math.PI, Math.PI * 2, 16),
        circle([0, h, 0], 2, 1, r, 0, Math.PI, 16),
        circle([0, -h, 0], 2, 1, r, Math.PI, Math.PI * 2, 16),
      ];
    }
    case "cylinder": {
      const { radius: r, halfHeight: h } = shape;
      return [
        circle([0, h, 0], 0, 2, r),
        circle([0, -h, 0], 0, 2, r),
        [
          [r, -h, 0],
          [r, h, 0],
        ],
        [
          [-r, -h, 0],
          [-r, h, 0],
        ],
        [
          [0, -h, r],
          [0, h, r],
        ],
        [
          [0, -h, -r],
          [0, h, -r],
        ],
      ];
    }
    default:
      return [];
  }
}
