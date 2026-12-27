import { mat4, vec3 } from 'gl-matrix';
import { Keybord, Mouse, ParticleSystemBehaviour, SceneEntity } from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';
import { ShapeHandles } from '@editor/sprites/shape-handles';
import { TerrainOverlay } from '@editor/terrain/tools/terrain-overlay';
import { ParticleShapeHandles, ShapeHandle } from './particle-shape-handles';

/** How near the mouse must be to a handle, and how far a handle must be from the entity's icon (screen pixels). */
const REACH = 9, ICON = 16;

/** Dragging the outline of where the selected particle system's particles are born. */
export class ParticleShapeTool {
  /** The mouse is on a handle, or drags one: the gizmos and the picker leave it alone. */
  mouseClaimed = false;
  private readonly overlay: TerrainOverlay;
  private target: ParticleSystemBehaviour | null = null;
  private dragging: ShapeHandle | null = null;
  /** From the mouse to the handle when it was pressed. */
  private grip: [number, number] = [0, 0];
  private wasDown = false;

  constructor(gl: WebGL2RenderingContext, private readonly editor: EditorService) {
    this.overlay = new TerrainOverlay(gl);
  }

  setTarget(entity: SceneEntity | null | undefined): void {
    this.target = entity?.getBehaviour(ParticleSystemBehaviour) ?? null;
    this.dragging = null;
  }

  updateEditor(): void {
    const down = !!Mouse.mouseButtonDown[0], pressed = down && !this.wasDown;
    this.wasDown = down;
    const entity = this.target?.parent as SceneEntity | undefined;
    const ctx = this.target?.active && entity?.scene?.objects.includes(entity) ? this.overlay.begin() : null;
    if (!ctx || !this.target) return this.rest();

    const { shape } = this.target, matrix = entity!.transform.modelMatrix as mat4;
    const project = (p: ArrayLike<number>) => this.overlay.project(vec3.transformMat4(vec3.create(), [p[0], p[1], p[2]], matrix));
    const k = this.overlay.pixelScale, middle = project([0, 0, 0]), mouse = [Mouse.mousePosition.x, Mouse.mousePosition.y] as const;
    const handles = ParticleShapeHandles.of(shape), screen = handles.map((h) => {
      const at = project(h.at(shape));
      return h === this.dragging || (at && middle && Math.hypot(at[0] - middle[0], at[1] - middle[1]) > ICON * k) ? at : null;
    });
    // A button that was pressed elsewhere, such as to turn the camera, does not take one on its way.
    const under = down && !pressed ? -1 : ShapeHandles.nearestPoint(screen, mouse, REACH * k), at = screen[under];
    if (pressed && at && !Keybord.keyDown['alt']) {
      this.dragging = handles[under];
      this.grip = [at[0] - mouse[0], at[1] - mouse[1]];
    }
    if (!down && this.dragging) {
      this.dragging = null;
      this.editor.sceneEdited.emit();
    }
    if (this.dragging) shape[this.dragging.size] = ParticleShapeHandles.sizeAt(this.dragging, shape, [mouse[0] + this.grip[0], mouse[1] + this.grip[1]], project);
    this.mouseClaimed = !!this.dragging || under >= 0;
    screen.forEach((p, i) => {
      const lit = this.dragging ? handles[i] === this.dragging : i === under;
      if (p) this.dot(ctx, lit ? project(handles[i].at(shape)) ?? p : p, (lit ? 6 : 4) * k, lit);
    });
  }

  /** Nothing to drag. */
  rest(): void {
    this.mouseClaimed = false;
    this.dragging = null;
    this.overlay.release();
  }

  destroy(): void {
    this.overlay.destroy();
  }

  private dot(ctx: CanvasRenderingContext2D, [x, y]: readonly [number, number], r: number, lit: boolean): void {
    ctx.fillStyle = lit ? 'rgba(255,184,107,1)' : 'rgba(255,255,255,0.9)';
    ctx.strokeStyle = 'rgba(0,0,0,0.7)';
    ctx.lineWidth = this.overlay.pixelScale;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.strokeRect(x - r, y - r, r * 2, r * 2);
  }
}
