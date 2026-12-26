import { CanvasViewport, Mouse, SceneEntity } from 'omega-game-engine';
import { TerrainOverlay } from '@editor/terrain/tools/terrain-overlay';
import { PoseSkeleton } from '@editor/animation/pose/pose-skeleton';
import { PlacedIcon, SceneIcons } from '../scene-editor/scene-icons';
import { scoped } from '../../../i18n/i18n';
import { BoneInfluence } from './bone-influence';

const tr = scoped('editor.viewport.skeleton.skeleton_gizmo');

const JOINT_RADIUS = 5;
/** How small the joints get when the character is far. */
const MIN_JOINT_RADIUS = 1.5;
/** How near (renderer pixels) a click must be to a joint to pick its bone. */
const HIT_RADIUS = 11;
const BONE = 'rgba(190, 220, 255, 0.32)';
const BONE_LINE = 'rgba(190, 220, 255, 0.85)';
const SELECTED = 'rgba(255, 170, 60, 0.6)';
const SELECTED_LINE = 'rgba(255, 170, 60, 1)';
const JOINT = 'rgba(20, 22, 30, 0.85)';

/** Draws the bones of a character over the Scene view, seen through its mesh, and says which one a click is on. */
export class SkeletonGizmo {
  private readonly overlay: TerrainOverlay;
  private joints: PlacedIcon[] = [];
  private shown = false;
  /** The bone under the mouse. */
  hovered: SceneEntity | null = null;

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
    this.hovered = null;
    if (!skeleton) return this.clear();
    const ctx = this.overlay.begin();
    if (!ctx) return;
    this.shown = true;
    const at = new Map<SceneEntity, [number, number]>();
    for (const bone of skeleton.bones) {
      const p = this.overlay.project(bone.transform.worldPosition);
      if (p) at.set(bone, p);
    }
    const lengths: number[] = [];
    ctx.lineWidth = 1.25 * this.overlay.pixelScale;
    for (const [bone, to] of at) {
      const above = skeleton.parentOf(bone), from = above && at.get(above);
      if (from) lengths.push(Math.hypot(to[0] - from[0], to[1] - from[1]));
      if (from) SkeletonGizmo.bone(ctx, from, to, above === selected);
      if (to[0] >= 0 && to[1] >= 0 && to[0] <= CanvasViewport.rendererWidth && to[1] <= CanvasViewport.rendererHeight) this.joints.push({ entity: bone, x: to[0], y: to[1] });
    }
    const hover = (this.hovered = this.boneAt(Mouse.mousePosition.x, Mouse.mousePosition.y));
    const radius = SkeletonGizmo.jointRadius(lengths);
    for (const { entity, x, y } of this.joints) {
      ctx.beginPath();
      ctx.arc(x, y, radius * (entity === hover ? 1.4 : 1), 0, Math.PI * 2);
      ctx.fillStyle = entity === selected ? SELECTED_LINE : JOINT;
      ctx.strokeStyle = entity === selected ? SELECTED_LINE : BONE_LINE;
      ctx.fill();
      ctx.stroke();
    }
    const named = this.joints.find((j) => j.entity === (hover ?? selected));
    if (named) this.label(ctx, skeleton, named);
  }

  clear(): void {
    this.joints = [];
    this.hovered = null;
    if (this.shown) this.overlay.begin();
    this.shown = false;
  }

  destroy(): void {
    this.overlay.destroy();
  }

  /** In proportion to the bones as they are seen, so that far ones do not cover the character. */
  static jointRadius(lengths: readonly number[]): number {
    const middle = [...lengths].sort((a, b) => a - b)[lengths.length >> 1] ?? Infinity;
    return Math.max(MIN_JOINT_RADIUS, Math.min(JOINT_RADIUS, middle * 0.14));
  }

  /** The bone's name beside its joint, and that it moves no mesh when nothing follows it. */
  private label(ctx: CanvasRenderingContext2D, skeleton: PoseSkeleton, { entity, x, y }: PlacedIcon): void {
    const px = this.overlay.pixelScale, high = 20 * px, pad = 6 * px, left = x + 14 * px;
    const text = BoneInfluence.movesMesh(skeleton, entity) ? entity.name : tr('label.moves_no_mesh', { bone: entity.name });
    ctx.font = `${12 * px}px sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = JOINT;
    ctx.beginPath();
    ctx.roundRect(left, y - high / 2, ctx.measureText(text).width + pad * 2, high, 4 * px);
    ctx.fill();
    ctx.fillStyle = 'white';
    ctx.fillText(text, left + pad, y);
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
