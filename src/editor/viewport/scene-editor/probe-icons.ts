import { vec3 } from 'gl-matrix';
import { ReflectionProbe, SceneEntity } from 'omega-game-engine';
import { ColliderLines } from './collider-lines';

/** The reflection probes' part of the Scene view's icons: a mirror ball, and the probe's box when it is selected. */
export class ProbeIcons {
  static has(entity: SceneEntity): boolean {
    return !!entity.getBehaviour(ReflectionProbe);
  }

  /** The box it reflects for, in the world. */
  static reach(entity: SceneEntity): { points: vec3[]; faint: boolean }[] {
    const probe = entity.getBehaviour(ReflectionProbe);
    if (!probe) return [];
    const matrix = entity.transform.modelMatrix;
    return ColliderLines.of({ type: 'box', halfExtents: [0.5, 0.5, 0.5] })
      .map((line) => ({ points: line.map((p) => vec3.transformMat4(vec3.create(), p, matrix)), faint: !probe.active }));
  }

  static drawGlyph(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = ctx.strokeStyle = '#8fd3ff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.stroke();
    // The ground in the ball, and its shine.
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0.15, Math.PI - 0.15);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-2, -2.4, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
}
