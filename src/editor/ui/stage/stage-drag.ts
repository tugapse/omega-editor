import { Affine, AffineMatrix, UiBox, UiNode, UiPoint } from 'omega-game-engine';
import { SnapLines, SnapResult, StageSnap } from './stage-snap';

/** What is being dragged: the element itself, or some of its sides. */
export type StageHandle = 'move' | 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

export const RESIZE_HANDLES: readonly Exclude<StageHandle, 'move'>[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];

export interface DragOptions {
  /** Keeps the shape it had. */
  keepRatio?: boolean;
  /** Sticks to nothing. */
  free?: boolean;
}

/** One drag of an element or of its handles, from where it started. */
export class StageDrag {
  private readonly box: UiBox;
  private readonly pivot: UiPoint;
  private readonly room: UiPoint;
  /** From pixels of the view to the parent's space. */
  private readonly toParent: AffineMatrix;
  /** How the element is turned and scaled in its parent. */
  private readonly turn: AffineMatrix;

  /**
   * @param node The element, as it is at the start.
   * @param onScreen The canvas's place on the view.
   * @param handle What is dragged.
   * @param start Where the pointer went down.
   * @param lines What it can stick to.
   * @param reach How near that has to be, in pixels of the view.
   */
  constructor(node: UiNode, onScreen: AffineMatrix, readonly handle: StageHandle, private readonly start: UiPoint, private readonly lines: SnapLines, private readonly reach = 6) {
    this.box = { x: node.x, y: node.y, width: node.width, height: node.height };
    this.pivot = { ...node.rect.pivot };
    this.room = { ...node.room };
    this.toParent = Affine.invert(Affine.multiply(onScreen, node.space)) ?? Affine.identity();
    const turn = Affine.multiply(Affine.invert(node.space) ?? Affine.identity(), node.matrix);
    this.turn = [turn[0], turn[1], turn[2], turn[3], 0, 0];
  }

  /** The parent's size, which the element's anchors go by. */
  get parent(): UiPoint {
    return this.room;
  }

  /**
   * Its box with the pointer somewhere.
   * @param x The pointer, in pixels of the view.
   */
  to(x: number, y: number, options: DragOptions = {}): SnapResult {
    const [a, b, c, d] = this.toParent, dx = x - this.start.x, dy = y - this.start.y;
    const moved = { x: a * dx + c * dy, y: b * dx + d * dy }, reach = options.free ? -1 : this.reach * Math.hypot(a, b);
    if (this.handle === 'move') return StageSnap.move({ ...this.box, x: this.box.x + moved.x, y: this.box.y + moved.y }, this.lines, reach);

    const side = StageDrag.side(this.handle), inverse = Affine.invert(this.turn) ?? Affine.identity();
    const [lx, ly] = Affine.apply(inverse, moved.x, moved.y);
    let width = Math.max(1, this.box.width + lx * side.x), height = Math.max(1, this.box.height + ly * side.y);
    if (options.keepRatio && side.x && side.y) {
      const k = Math.max(width / this.box.width, height / this.box.height);
      width = this.box.width * k;
      height = this.box.height * k;
    }
    const box = this.resized(width, height, side);
    const straight = Math.abs(this.turn[1]) < 1e-6 && Math.abs(this.turn[0] - 1) < 1e-6 && Math.abs(this.turn[3] - 1) < 1e-6;
    // On something turned or scaled its sides are not where its box says.
    return straight && !options.keepRatio ? StageSnap.resize(box, side, this.lines, reach) : { box, guides: { x: [], y: [] } };
  }

  /** Which sides a handle moves. */
  static side(handle: StageHandle): UiPoint {
    if (handle === 'move') return { x: 0, y: 0 };
    return { x: handle.includes('e') ? 1 : handle.includes('w') ? -1 : 0, y: handle.includes('s') ? 1 : handle.includes('n') ? -1 : 0 };
  }

  /** The box of another size whose opposite corner stays where it is, turned or not. */
  private resized(width: number, height: number, side: UiPoint): UiBox {
    const { box, pivot, turn } = this;
    const still = { x: side.x ? (1 - side.x) / 2 : pivot.x, y: side.y ? (1 - side.y) / 2 : pivot.y };
    const [mx, my] = Affine.apply(turn, (still.x - pivot.x) * (box.width - width), (still.y - pivot.y) * (box.height - height));
    return { x: box.x + box.width * pivot.x + mx - width * pivot.x, y: box.y + box.height * pivot.y + my - height * pivot.y, width, height };
  }
}
