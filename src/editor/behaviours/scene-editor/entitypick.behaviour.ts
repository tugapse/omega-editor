import { SceneTreeService } from "@editor/services/scene-tree.service";
import {
  RendererBehaviour,
  Texture,
  Shader,
  ColorMaterial,
  ShaderSources,
  MeshData,
  Mouse,
  Scene,
  Keybord,
  ShaderUniformsEnum,
  CanvasViewport,
  Transform,
  SceneEntity,
} from "omega-game-engine";
import { AsyncPixelReader } from "./async-pixel-reader";
import { GizmosBoxBehaviour } from "./gizmos-behaviour";

// Picks the entity under the mouse when the left button goes down: the scene
// is drawn once with each entity's index as its colour, and that pixel is read
// back a frame or two later without waiting for the GPU (AsyncPixelReader).

export class EntityPicker extends RendererBehaviour {
  renderTexture: Texture;
  selectedEntityId = -1;
  width = 0;
  height = 0;
  boundingBehaviour!: GizmosBoxBehaviour;
  lastClickedId = -1;
  dontNeedControlToSelect = true;

  private reader?: AsyncPixelReader;
  /** The objects as they were when the pick was drawn (the index is into them). */
  private pickedFrom: SceneEntity[] = [];
  /** Where the left button last went down (canvas pixels), until a frame picks there. */
  private press: { x: number; y: number; at: number } | null = null;
  // Taken from the event: a quick click can begin and end between two slow frames.
  private readonly onMouseDown = (e: MouseEvent): void => {
    if (e.button !== 0) return;
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    this.press = { x: Math.max(e.clientX - r.x, 0), y: Math.max(e.clientY - r.y, 0), at: performance.now() };
  };

  constructor(
    gl: WebGL2RenderingContext,
    private sceneTreeService: SceneTreeService,
  ) {
    super(gl);
    this.renderTexture = Texture.create(gl, 1024, 1024, null);

    this.shader = new Shader(
      gl,
      new ColorMaterial(),
      ShaderSources.frag.entity_picker,
    );
    this.shader.initialize();
    this.mesh.meshData = new MeshData([]);
    (gl.canvas as HTMLCanvasElement).addEventListener?.("mousedown", this.onMouseDown);
  }

  override destroy(): void {
    (this._gl.canvas as HTMLCanvasElement).removeEventListener?.("mousedown", this.onMouseDown);
    this.reader?.destroy();
    super.destroy();
  }

  override draw(): void {
    const pixel = this.reader?.poll();
    if (pixel) this.applyPick(pixel[0]);

    const press = this.press;
    if (!press) return;
    // A press the gizmo took, or too old (the picker was not drawn meanwhile), is dropped.
    if (this.boundingBehaviour?.mouseClaimed || performance.now() - press.at > 500) {
      this.press = null;
      return;
    }
    if (this.renderAndGetSelected(press.x, press.y)) this.press = null;
  }

  /** The pick has landed: entity index + 1 under the mouse (0 for none). */
  private applyPick(id: number): void {
    // The gizmo took the click meanwhile (its handle was under the mouse).
    if (this.boundingBehaviour?.mouseClaimed) return;
    const obs = this.pickedFrom;
    if (id !== this.selectedEntityId) {
      this.selectedEntityId = id;
      this.boundingBehaviour?.setTargetEntity(id > 0 ? obs[id - 1] ?? null : null);
    }
    if (!this.canSelectEntity()) return;
    this.lastClickedId = this.selectedEntityId;
    let selectedEntity = id > 0 ? obs[id - 1] : undefined;
    // A terrain's chunks are made by it: clicking one selects the terrain.
    if (selectedEntity?.transient) selectedEntity = selectedEntity.transform.parent?.parentEntity ?? undefined;
    this.sceneTreeService.onEntitySelected.emit(selectedEntity);
  }

  private canSelectEntity(): boolean {
    return (
      (this.dontNeedControlToSelect || Keybord.keyDown["control"]) &&
      !!this.sceneTreeService &&
      this.selectedEntityId !== this.lastClickedId
    );
  }

  /**
   * Draws the picking pass and asks for the pixel at (x, y), in canvas pixels
   * (applyPick takes it when it lands). False when it could not yet.
   */
  public renderAndGetSelected(x = Mouse.mousePosition.x, y = Mouse.mousePosition.y): boolean {
    if (!this.shader?._shaderProgram) return false;
    if (!this._initialized) super.initialize();
    this.reader ??= new AsyncPixelReader(this._gl);
    if (this.reader.busy) return false;

    this.refreshTexture();
    this.startPass(this.renderTexture.glTexture!, this.width, this.height);

    this._gl.clearColor(0, 0, 0, 0);
    this._gl.clear(this._gl.COLOR_BUFFER_BIT | this._gl.DEPTH_BUFFER_BIT);

    const obs = (this.parent as Scene)?.objects;

    if (!obs) {
      this.endPass();
      return true;
    }
    this.pickedFrom = obs.slice();

    let count = 0;
    this.shader.use();

    const posLoc = this._gl.getAttribLocation(
      this.shader._shaderProgram,
      ShaderUniformsEnum.A_POSITION,
    );

    for (const ob of obs) {
      count += 1;
      const renderer = ob.getBehaviour(RendererBehaviour);

      if (
        renderer?.shader?._shaderProgram &&
        renderer.shader.buffers.position
      ) {
        if (posLoc !== -1) {
          this._gl.bindBuffer(
            this._gl.ARRAY_BUFFER,
            renderer.shader.buffers.position,
          );
          this._gl.vertexAttribPointer(posLoc, 3, this._gl.FLOAT, false, 0, 0);
          this._gl.enableVertexAttribArray(posLoc);
        }

        if (renderer.shader.buffers.indices) {
          this._gl.bindBuffer(
            this._gl.ELEMENT_ARRAY_BUFFER,
            renderer.shader.buffers.indices,
          );
        }

        this.shader.setFloat("u_entity_id", count);
        this.setMatrices(ob.transform);
        // The renderer's own count and index type (a terrain chunk's are
        // its level of detail's, in 32 bits).
        this._gl.drawElements(
          this._gl.TRIANGLES,
          renderer.indexCount,
          renderer.shader.indexType,
          0,
        );

        if (posLoc !== -1) {
          this._gl.disableVertexAttribArray(posLoc);
        }
      }
    }

    this.shader.setFloat("u_entity_id", 0);

    // The pixel under the mouse, read without waiting for the GPU.
    this.reader.request(x, this.height - y);

    this.endPass();
    return true;
  }

  private refreshTexture(): void {
    if (
      this.width !== CanvasViewport.rendererWidth ||
      this.height !== CanvasViewport.rendererHeight
    ) {
      if (this.renderTexture) this.renderTexture.destroy();

      this.width = CanvasViewport.rendererWidth;
      this.height = CanvasViewport.rendererHeight;
      this.renderTexture = Texture.create(this._gl, this.width, this.height);
    }
  }

  setMatrices(transform: Transform): void {
    if (this.shader) {
      // CRITICAL FIX 2: Force it to set u_worldMatrix to match vertex.vert exactly
      this.shader.setMat4(
        ShaderUniformsEnum.U_MODEL_MATRIX,
        transform.modelMatrix,
      );
      this.shader.setMat4("u_worldMatrix", transform.modelMatrix);
    }
  }
}
