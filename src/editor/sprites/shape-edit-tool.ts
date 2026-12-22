import { vec3 } from 'gl-matrix';
import { Camera, Keybord, Mouse, Point2 } from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';
import { Raycast } from '@editor/viewport/scene-editor/raycast';
import { TerrainOverlay } from '@editor/terrain/tools/terrain-overlay';
import { ShapeEditState } from './shape-edit-state';
import { ShapeHandles, ScreenPoint } from './shape-handles';
import { TileCells } from './tile-cells';

/** How near the mouse must be to a point or a side, in screen pixels. */
const REACH = 9;

/**
 * Editing a sprite shape's points in the Scene view, while its inspector has
 * it on: drag a point to move it, press on a side to add one there, Shift
 * and a press on a point removes it, Ctrl and a press elsewhere adds one at
 * the end. Each change is one undo step.
 */
export class ShapeEditTool {
  /** True while editing: the gizmos and the picker leave the mouse to it. */
  mouseClaimed = false;
  private readonly overlay: TerrainOverlay;
  private wasDown = false;
  private dragging = -1;
  private before: Point2[] | null = null;

  constructor(gl: WebGL2RenderingContext, private readonly editor: EditorService) {
    this.overlay = new TerrainOverlay(gl);
  }

  updateEditor(): void {
    const s = this.editor.shapeEdit.value;
    if (!s || !s.shape.parent?.scene) {
      if (this.before && s) this.end(s);
      this.mouseClaimed = false;
      this.before = null;
      this.dragging = -1;
      this.overlay.release();
      return;
    }
    this.mouseClaimed = true;
    const ctx = this.overlay.begin();
    const shape = s.shape;
    shape.transform.updateMatrices();
    const model = shape.transform.modelMatrix;
    const screen: ScreenPoint[] = shape.points.map((p) => this.overlay.project(vec3.transformMat4(vec3.create(), [p[0], p[1], 0], model)));
    const mouse: [number, number] = [Mouse.mousePosition.x, Mouse.mousePosition.y];
    const reach = REACH * this.overlay.pixelScale;
    const camera = Camera.mainCamera;
    const local = TileCells.localHit(Raycast.screenPointToRayOrigin(camera), Raycast.screenPointToRay(camera), model);
    const hover = ShapeHandles.nearestPoint(screen, mouse, reach);
    const side = hover < 0 ? ShapeHandles.nearestSide(screen, shape.closed, mouse, reach) : -1;

    const down = !!Mouse.mouseButtonDown[0] && !Keybord.keyDown['alt'];
    const pressed = down && !this.wasDown;
    this.wasDown = down;
    if (pressed) this.press(s, hover, side, local);
    if (down && this.dragging >= 0 && local) {
      shape.points[this.dragging] = ShapeHandles.rounded(local);
      shape.refresh();
    }
    if (!down && this.before) this.end(s);
    if (ctx) this.draw(ctx, screen, shape.closed, this.dragging >= 0 ? this.dragging : hover, side);
  }

  private press(s: ShapeEditState, hover: number, side: number, local: [number, number] | null): void {
    const shape = s.shape;
    this.before = shape.points.map((p) => [p[0], p[1]] as Point2);
    if (hover >= 0 && Keybord.keyDown['shift']) {
      shape.points = ShapeHandles.remove(shape.points, hover, shape.closed ? 3 : 2);
      shape.refresh();
      return;
    }
    if (hover >= 0) {
      this.dragging = hover;
    } else if (side >= 0 && local) {
      shape.points = ShapeHandles.insert(shape.points, side, ShapeHandles.rounded(local));
      this.dragging = side + 1;
    } else if (Keybord.keyDown['control'] && local) {
      shape.points = ShapeHandles.insert(shape.points, shape.points.length - 1, ShapeHandles.rounded(local));
      this.dragging = shape.points.length - 1;
    }
    shape.refresh();
  }

  private end(s: ShapeEditState): void {
    const before = this.before!, after = s.shape.points.map((p) => [p[0], p[1]] as Point2);
    this.before = null;
    this.dragging = -1;
    if (!ShapeHandles.same(before, after)) s.record(before, after);
  }

  /** The points joined in order, the one under the mouse (or dragged) bigger, the side a point would go on lit. */
  private draw(ctx: CanvasRenderingContext2D, screen: ScreenPoint[], closed: boolean, active: number, side: number): void {
    const k = this.overlay.pixelScale;
    const line = (a: ScreenPoint, b: ScreenPoint, style: string, width: number) => {
      if (!a || !b) return;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.strokeStyle = style;
      ctx.lineWidth = width * k;
      ctx.stroke();
    };
    const sides = closed ? screen.length : screen.length - 1;
    for (let i = 0; i < sides; i++) {
      line(screen[i], screen[(i + 1) % screen.length], i === side ? 'rgba(120,200,255,0.95)' : 'rgba(255,255,255,0.6)', i === side ? 2 : 1);
    }
    screen.forEach((p, i) => {
      if (!p) return;
      const r = (i === active ? 6 : 4) * k;
      ctx.fillStyle = i === active ? (Keybord.keyDown['shift'] ? 'rgba(255,90,90,0.95)' : 'rgba(120,200,255,0.95)') : 'rgba(255,255,255,0.9)';
      ctx.strokeStyle = 'rgba(0,0,0,0.7)';
      ctx.lineWidth = k;
      ctx.fillRect(p[0] - r, p[1] - r, r * 2, r * 2);
      ctx.strokeRect(p[0] - r, p[1] - r, r * 2, r * 2);
    });
  }

  destroy(): void {
    this.overlay.destroy();
  }
}
