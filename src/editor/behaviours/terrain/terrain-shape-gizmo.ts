// The selected relief-recipe shape drawn over the viewport: its outline on
// the ground (solid where it ends, dashed where it is full), its handles, and
// a painted shape's map as dots.
import { vec3 } from 'gl-matrix';
import { gridArea, ReliefArea, TerrainBehaviour } from 'omega-game-engine';
import { LayerShape } from '@editor/scene/relief-layers/layer-types';
import { ShapeFrame } from '@editor/scene/relief-layers/layer-shapes';
import { ShapeHandle, shapeHandles, shapeOutline } from '@editor/scene/relief-layers/shape-handles';
import { TerrainOverlay } from './terrain-overlay';

/** About as many dots as a painted map is drawn with. */
const MAX_DOTS = 6000;

/** The terrain's area and proportions, for relative coordinates. */
export interface GizmoSpace {
  area: ReliefArea;
  frame: ShapeFrame;
}

/**
 * The area and proportions of a terrain.
 * @param terrain The terrain.
 * @returns Its gizmo space.
 */
export function gizmoSpace(terrain: TerrainBehaviour): GizmoSpace {
  const area = gridArea(terrain.grid);
  const w = area.x1 - area.x0, d = area.z1 - area.z0, unit = Math.max(w, d, 1e-6);
  return { area, frame: { sx: w / unit, sz: d / unit } };
}

/**
 * A relative point on the ground, in world space.
 * @param terrain The terrain.
 * @param space Its gizmo space.
 * @param u Relative x.
 * @param v Relative z.
 * @param out Where to write it.
 * @returns `out`.
 */
export function groundPoint(terrain: TerrainBehaviour, space: GizmoSpace, u: number, v: number, out = vec3.create()): vec3 {
  const { area } = space;
  const x = area.x0 + u * (area.x1 - area.x0), z = area.z0 + v * (area.z1 - area.z0);
  vec3.set(out, x, (terrain.grid.heightAt(x, z) ?? 0) + 0.5, z);
  return vec3.transformMat4(out, out, terrain.transform.modelMatrix);
}

/**
 * The handle under the mouse.
 * @param handles The handles.
 * @param project Projects a handle to the screen.
 * @param mouse The mouse, in the overlay's pixels.
 * @param pick How near counts, in pixels.
 * @returns The handle, or null.
 */
export function handleAt(handles: ShapeHandle[], project: (h: ShapeHandle) => [number, number] | null, mouse: { x: number; y: number }, pick: number): ShapeHandle | null {
  let best: ShapeHandle | null = null, bestD = pick;
  for (const h of handles) {
    const q = project(h);
    const d = q ? Math.hypot(q[0] - mouse.x, q[1] - mouse.y) : Infinity;
    if (d < bestD) { best = h; bestD = d; }
  }
  return best;
}

/**
 * Draws a shape's gizmo.
 * @param ctx The overlay's 2D context.
 * @param overlay The overlay (to project points).
 * @param terrain The terrain.
 * @param shape The shape.
 * @param map A painted shape's map, if any.
 * @param hover The handle under the mouse (or being dragged).
 * @param px The overlay's pixel scale.
 */
export function drawShapeGizmo(
  ctx: CanvasRenderingContext2D, overlay: TerrainOverlay, terrain: TerrainBehaviour, shape: LayerShape,
  map: Uint8Array | Float32Array | null, hover: string | null, px: number,
): void {
  const space = gizmoSpace(terrain);
  const p = vec3.create();
  const project = (u: number, v: number) => overlay.project(groundPoint(terrain, space, u, v, p));

  if (shape.kind === 'painted' && map) drawMap(ctx, shape.size, map, project, px);

  ctx.lineWidth = 2 * px;
  for (const line of shapeOutline(shape, space.frame)) {
    ctx.strokeStyle = line.soft ? 'rgba(255, 196, 60, 0.75)' : 'rgba(255, 140, 40, 0.95)';
    ctx.setLineDash(line.soft ? [6 * px, 5 * px] : []);
    ctx.beginPath();
    let open = false;
    for (const [u, v] of line.points) {
      const q = project(u, v);
      if (!q) { open = false; continue; }
      if (open) ctx.lineTo(q[0], q[1]);
      else { ctx.moveTo(q[0], q[1]); open = true; }
    }
    ctx.stroke();
  }
  ctx.setLineDash([]);

  for (const h of shapeHandles(shape, space.frame)) {
    const q = project(h.u, h.v);
    if (!q) continue;
    const r = (h.id === hover ? 7 : 5) * px;
    ctx.fillStyle = h.id === hover ? '#ffffff' : h.role === 'center' || h.role === 'point' ? '#ff8c28' : '#ffc43c';
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.lineWidth = 1.5 * px;
    ctx.beginPath();
    if (h.role === 'center') ctx.rect(q[0] - r, q[1] - r, r * 2, r * 2);
    else ctx.arc(q[0], q[1], r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

/** A painted map as dots, as opaque as the map is there. */
function drawMap(
  ctx: CanvasRenderingContext2D, size: number, map: Uint8Array | Float32Array,
  project: (u: number, v: number) => [number, number] | null, px: number,
): void {
  const scale = map instanceof Uint8Array ? 1 / 255 : 1;
  const stride = Math.max(1, Math.ceil(size / Math.sqrt(MAX_DOTS)));
  const dot = 2.2 * px, n = size - 1;
  for (let j = 0; j < size; j += stride) {
    for (let i = 0; i < size; i += stride) {
      const w = map[j * size + i] * scale;
      if (w < 0.03) continue;
      const q = project(i / n, j / n);
      if (!q) continue;
      ctx.fillStyle = `rgba(255, 196, 60, ${(0.15 + w * 0.75).toFixed(2)})`;
      ctx.fillRect(q[0] - dot / 2, q[1] - dot / 2, dot, dot);
    }
  }
}
