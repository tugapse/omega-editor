import { CanvasViewport, Mouse, SceneEntity } from 'omega-game-engine';
import { TerrainOverlay } from '@editor/terrain/tools/terrain-overlay';
import { PoseSkeleton } from '@editor/animation/pose/pose-skeleton';
import { PlacedIcon, SceneIcons } from './scene-icons';

const JOINT_RADIUS = 5;
/** How near (renderer pixels) a click must be to a joint to pick its bone. */
const HIT_RADIUS = 11;
const BONE = 'rgba(190, 220, 255, 0.32)';
const BONE_LINE = 'rgba(190, 220, 255, 0.85)';
const SELECTED = 'rgba(255, 170, 60, 0.6)';
const SELECTED_LINE = 'rgba(255, 170, 60, 1)';
const JOINT = 'rgba(20, 22, 30, 0.85)';

/** Draws the bones of the character being posed over the Scene view, seen through its mesh, and says which one a click is on. */
export class SkeletonGizmo {
  private readonly overlay: TerrainOverlay;
  private joints: PlacedIcon[] = [];
  private shown = false;

  constructor(gl: WebGL2RenderingContext) {
    this.overlay = new TerrainOverlay(gl);
  }

  /** The bone whose joint is at a place of the view (renderer pixels). */
  boneAt(x: number, y: number): SceneEntity | null {
    return SceneIcons.at(this.joints, x, y, HIT_RADIUS);
  }

  /** Draws this frame's bones; none without a skeleton. */
  update(skeleton: PoseSkeleton | null, selected: SceneEntity | null): void {
    this.joints = [];
    if (!skeleton) return this.clear();
    const ctx = this.overlay.begin();
    if (!ctx) return;
    this.shown = true;
    const at = new Map<SceneEntity, [number, number]>();
    for (const bone of skeleton.bones) {
      const p = this.overlay.project(bone.transform.worldPosition);
      if (p) at.set(bone, p);
    }
    ctx.lineWidth = 1.25 * this.overlay.pixelScale;
    for (const [bone, to] of at) {
      const above = skeleton.parentOf(bone), from = above && at.get(above);
      if (from) SkeletonGizmo.bone(ctx, from, to, above === selected);
      if (to[0] >= 0 && to[1] >= 0 && to[0] <= CanvasViewport.rendererWidth && to[1] <= CanvasViewport.rendererHeight) this.joints.push({ entity: bone, x: to[0], y: to[1] });
    }
    const hover = this.boneAt(Mouse.mousePosition.x, Mouse.mousePosition.y);
    for (const { entity, x, y } of this.joints) {
      ctx.beginPath();
      ctx.arc(x, y, JOINT_RADIUS * (entity === hover ? 1.4 : 1), 0, Math.PI * 2);
      ctx.fillStyle = entity === selected ? SELECTED_LINE : JOINT;
      ctx.strokeStyle = entity === selected ? SELECTED_LINE : BONE_LINE;
      ctx.fill();
      ctx.stroke();
    }
  }

  clear(): void {
    this.joints = [];
    if (this.shown) this.overlay.begin();
    this.shown = false;
  }

  destroy(): void {
    this.overlay.destroy();
  }

  /** Wide near where it turns, ending in a point. */
  private static bone(ctx: CanvasRenderingContext2D, from: [number, number], to: [number, number], selected: boolean): void {
    const dx = to[0] - from[0], dy = to[1] - from[1], length = Math.hypot(dx, dy);
    if (length < 1) return;
    const wide = Math.min(length * 0.12, 9) / length, x = from[0] + dx * 0.16, y = from[1] + dy * 0.16;
    ctx.beginPath();
    ctx.moveTo(from[0], from[1]);
    ctx.lineTo(x - dy * wide, y + dx * wide);
    ctx.lineTo(to[0], to[1]);
    ctx.lineTo(x + dy * wide, y - dx * wide);
    ctx.closePath();
    ctx.fillStyle = selected ? SELECTED : BONE;
    ctx.strokeStyle = selected ? SELECTED_LINE : BONE_LINE;
    ctx.fill();
    ctx.stroke();
  }
}
