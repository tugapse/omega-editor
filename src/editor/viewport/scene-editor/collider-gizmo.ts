import { vec3 } from "gl-matrix";
import { ColliderBehaviour, SceneEntity } from "omega-game-engine";
import { TerrainOverlay } from "@editor/terrain/tools/terrain-overlay";
import { ColliderLines } from "./collider-lines";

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
      for (const line of ColliderLines.of(c.shape)) {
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

