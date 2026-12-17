// The generator mask drawn over the viewport while its brush is on: a dot on
// the ground every few metres, as opaque as the mask is there.
import { vec3 } from 'gl-matrix';
import { TerrainBehaviour } from 'omega-game-engine';
import { ReliefMask } from '@editor/terrain/relief/relief-mask';
import { TerrainOverlay } from './terrain-overlay';

/** About as many dots as are drawn at most, however big the terrain is. */
const MAX_DOTS = 9000;

/** The generator mask's dots over the viewport. */
export class TerrainMaskOverlay {
  /**
   * Draws the mask's dots.
   * @param ctx The overlay's 2D context.
   * @param overlay The overlay (to project points).
   * @param terrain The terrain the mask is on.
   * @param mask The mask.
   * @param px The overlay's pixel scale.
   */
  static draw(ctx: CanvasRenderingContext2D, overlay: TerrainOverlay, terrain: TerrainBehaviour, mask: ReliefMask, px: number): void {
    const grid = terrain.grid;
    const chunks = grid.all().filter((c) => mask.inverted || mask.chunks.has(ReliefMask.key(c.cx, c.cz)));
    if (!chunks.length) return;
    const n = mask.side - 1;
    // Every `stride` vertices, so the whole mask stays under MAX_DOTS.
    const perChunk = MAX_DOTS / chunks.length;
    const stride = Math.max(1, Math.ceil(n / Math.max(Math.sqrt(perChunk) - 1, 1)));
    const m = terrain.transform.modelMatrix;
    const p = vec3.create();
    const size = 2.2 * px;
    for (const c of chunks) {
      const sp = c.spacing;
      for (let j = 0; j <= n; j += stride) {
        for (let i = 0; i <= n; i += stride) {
          const k = j * mask.side + i;
          const v = mask.atVertex(c.cx, c.cz, k);
          if (v < 0.03) continue;
          vec3.set(p, c.originX + i * sp, c.heights[k] + 0.3, c.originZ + j * sp);
          vec3.transformMat4(p, p, m);
          const q = overlay.project(p);
          if (!q) continue;
          ctx.fillStyle = `rgba(255, 196, 60, ${(0.15 + v * 0.75).toFixed(2)})`;
          ctx.fillRect(q[0] - size / 2, q[1] - size / 2, size, size);
        }
      }
    }
  }
}

