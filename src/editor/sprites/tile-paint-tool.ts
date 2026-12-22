import { vec3 } from 'gl-matrix';
import { Camera, Keybord, Mouse } from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';
import { Raycast } from '@editor/viewport/scene-editor/raycast';
import { TerrainOverlay } from '@editor/terrain/tools/terrain-overlay';
import { TileCells } from './tile-cells';
import { TilePaintState } from './tile-paint-state';

/**
 * The tile brush in the Scene view: while the tilemap inspector has it on, a
 * press paints (or with Shift erases) the cell under the mouse, and dragging
 * paints the cells it passes. Each stroke is one undo step.
 */
export class TilePaintTool {
  /** True while the brush is on: the gizmos and the picker leave the mouse to it. */
  mouseClaimed = false;
  private readonly overlay: TerrainOverlay;
  private wasDown = false;
  private last: [number, number] | null = null;
  private before: number[] | null = null;

  constructor(gl: WebGL2RenderingContext, private readonly editor: EditorService) {
    this.overlay = new TerrainOverlay(gl);
  }

  updateEditor(): void {
    const s = this.editor.tilePaint.value;
    if (!s || !s.tilemap.parent?.scene) {
      if (this.before && s) this.endStroke(s);
      this.mouseClaimed = false;
      this.before = null;
      this.overlay.release();
      return;
    }
    this.mouseClaimed = true;
    const tilemap = s.tilemap;
    tilemap.transform.updateMatrices();
    const camera = Camera.mainCamera;
    const local = TileCells.localHit(Raycast.screenPointToRayOrigin(camera), Raycast.screenPointToRay(camera), tilemap.transform.modelMatrix);
    const cell = local && TileCells.cell(local, tilemap.tileSize, tilemap.grid.width, tilemap.grid.height);
    const down = !!Mouse.mouseButtonDown[0] && !Keybord.keyDown['alt'];
    const pressed = down && !this.wasDown;
    this.wasDown = down;

    if (pressed) {
      this.before = [...tilemap.grid.tiles];
      this.last = null;
    }
    if (down && this.before && cell) {
      const tile = s.erase || Keybord.keyDown['shift'] ? -1 : s.tile;
      for (const [x, y] of this.last ? TileCells.line(this.last, cell) : [cell]) tilemap.setTile(x, y, tile);
      this.last = cell;
    }
    if (!down && this.before) this.endStroke(s);
    this.draw(s, cell);
  }

  private endStroke(s: TilePaintState): void {
    const before = this.before!, after = [...s.tilemap.grid.tiles];
    this.before = null;
    this.last = null;
    if (before.some((t, i) => t !== after[i])) s.record(before, after);
  }

  /** The grid's outline and the cell under the mouse. */
  private draw(s: TilePaintState, cell: [number, number] | null): void {
    const ctx = this.overlay.begin();
    if (!ctx) return;
    const t = s.tilemap, size = t.tileSize, model = t.transform.modelMatrix;
    const world = (x: number, y: number) => vec3.transformMat4(vec3.create(), [x * size, y * size, 0], model);
    const outline = (x0: number, y0: number, x1: number, y1: number, style: string, width: number) => {
      const pts = [world(x0, y0), world(x1, y0), world(x1, y1), world(x0, y1)].map((p) => this.overlay.project(p));
      if (pts.some((p) => !p)) return;
      ctx.beginPath();
      pts.forEach((p, i) => (i ? ctx.lineTo(p![0], p![1]) : ctx.moveTo(p![0], p![1])));
      ctx.closePath();
      ctx.strokeStyle = style;
      ctx.lineWidth = width * this.overlay.pixelScale;
      ctx.stroke();
    };
    outline(0, 0, t.grid.width, t.grid.height, 'rgba(255,255,255,0.5)', 1);
    if (cell) {
      const erase = s.erase || Keybord.keyDown['shift'];
      outline(cell[0], cell[1], cell[0] + 1, cell[1] + 1, erase ? 'rgba(255,90,90,0.95)' : 'rgba(120,200,255,0.95)', 2);
    }
  }

  destroy(): void {
    this.overlay.destroy();
  }
}
