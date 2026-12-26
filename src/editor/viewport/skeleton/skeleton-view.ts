import { SceneEntity } from 'omega-game-engine';
import { PoseSkeleton } from '@editor/animation/pose/pose-skeleton';
import { InfluencePainter } from './influence-painter';
import { SkeletonFinder } from './skeleton-finder';
import { SkeletonGizmo } from './skeleton-gizmo';

/** The skeleton of what is selected in the Scene view: its bones, and what the one under the mouse or selected moves. */
export class SkeletonView {
  private readonly gizmo: SkeletonGizmo;
  private readonly painter: InfluencePainter;
  private readonly finder = new SkeletonFinder();
  private skeleton: PoseSkeleton | null = null;
  private selected: SceneEntity | null = null;
  private paints = false;

  constructor(gl: WebGL2RenderingContext) {
    this.gizmo = new SkeletonGizmo(gl);
    this.painter = new InfluencePainter(gl);
  }

  boneAt(x: number, y: number): SceneEntity | null {
    return this.gizmo.boneAt(x, y);
  }

  /**
   * Draws this frame's bones.
   * @param posed The skeleton being posed: its bones always show.
   * @param on Whether the skeleton of what is selected shows, and what its bones move.
   */
  update(posed: PoseSkeleton | null, selected: SceneEntity | null, on: boolean): void {
    this.selected = selected;
    this.paints = on;
    this.skeleton = posed ?? (on ? this.finder.of(selected) : null);
    this.gizmo.update(this.skeleton, selected);
  }

  /** Paints what the bone moves. Called once the scene is drawn. */
  paint(): void {
    if (this.paints) this.painter.draw(this.skeleton, this.gizmo.hovered ?? this.selected);
  }

  clear(): void {
    this.skeleton = null;
    this.gizmo.clear();
  }

  destroy(): void {
    this.gizmo.destroy();
    this.painter.destroy();
  }
}
