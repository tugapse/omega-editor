import { vec3 } from 'gl-matrix';
import { PostProcessVolume, SceneEntity } from 'omega-game-engine';
import { ColliderLines } from './collider-lines';

/** The post-process volumes' part of the Scene view's icons: a picture's corners with a glow, and the box of one for a place. */
export class VolumeIcons {
  static has(entity: SceneEntity): boolean {
    return !!entity.getBehaviour(PostProcessVolume);
  }

  /** The box it counts in, in the world; nothing when it is for the whole scene. */
  static reach(entity: SceneEntity): { points: vec3[]; faint: boolean }[] {
    const volume = entity.getBehaviour(PostProcessVolume);
    if (!volume || volume.isGlobal) return [];
    const matrix = entity.transform.modelMatrix;
    return ColliderLines.of({ type: 'box', halfExtents: [0.5, 0.5, 0.5] })
      .map((line) => ({ points: line.map((p) => vec3.transformMat4(vec3.create(), p, matrix)), faint: !volume.active }));
  }

  static drawGlyph(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = ctx.strokeStyle = '#c9a6ff';
    ctx.lineWidth = 1.4;
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      ctx.beginPath();
      ctx.moveTo(x * 6, y * 2.5);
      ctx.lineTo(x * 6, y * 5);
      ctx.lineTo(x * 3, y * 5);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }
}
