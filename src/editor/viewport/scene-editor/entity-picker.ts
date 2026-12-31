import { SceneTreeService } from "@editor/scene/tree/scene-tree.service";
import {
  DrawableBehaviour,
  InstancedMeshRendererBehaviour,
  ParticleSystemBehaviour,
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
  PrefabInstances,
  UnlitMaterial,
} from "omega-game-engine";
import { mat4 } from "gl-matrix";
import { Subscription } from "rxjs";
import { AsyncPixelReader } from "./async-pixel-reader";
import { GizmosBoxBehaviour } from "../gizmos/gizmos-behaviour";
import { WorldPanel } from "../world-panel";
import { PanelQuad } from "./panel-quad";
import { PickItem, PickOrder } from "./pick-order";
import { PickPass } from "./pick-pass";
import type { PickableGizmo } from "./script-gizmos";
import { TriangleSoup } from "./triangle-soup";

/**
 * Picks the entity under the mouse when the left button goes down: the scene
 * is drawn once with each entity's index as its colour, and that pixel is read
 * back a frame or two later without waiting for the GPU (AsyncPixelReader).
 * @extends RendererBehaviour
 */
export class EntityPicker extends RendererBehaviour {
  /** The texture used for rendering the picking pass. */
  renderTexture: Texture;
  /** The ID of the entity currently selected. */
  selectedEntityId = -1;
  /** The width of the rendering viewport. */
  width = 0;
  /** The height of the rendering viewport. */
  height = 0;
  /** Behaviour responsible for drawing gizmos, used to check for mouse claims. */
  boundingBehaviour!: GizmosBoxBehaviour;
  /** An icon drawn over the view (lights, cameras) at canvas pixels (x, y): it wins over meshes. */
  iconAt?: (x: number, y: number) => SceneEntity | null;
  /** What scripts draw to be clicked on, this frame. */
  gizmos?: () => PickableGizmo[];
  /** If true, selection can occur without holding the control key. */
  dontNeedControlToSelect = true;
  /** Entities the pick passes through (locked in the editor). */
  skip?: (entity: SceneEntity) => boolean;

  /** The asynchronous pixel reader instance. */
  private reader?: AsyncPixelReader;
  private readonly pass: PickPass;
  private readonly soup: TriangleSoup;
  /** What is selected now (from anywhere: the viewport, the scene tree...). */
  private current: SceneEntity | undefined;
  /** Subscription to the scene tree's entity selection events. */
  private selection?: Subscription;
  /** The objects as they were when the pick was drawn (the index is into them). */
  private pickedFrom: SceneEntity[] = [];
  /** Where the left button last went down (canvas pixels), until a frame picks there. */
  private press: { x: number; y: number; at: number } | null = null;
  // Taken from the event: a quick click can begin and end between two slow frames.
  /**
   * Handles the mouse down event to record the click position.
   * @param e The MouseEvent object.
   */
  private readonly onMouseDown = (e: MouseEvent): void => {
    if (e.button !== 0) return;
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    this.press = {
      x: Math.max(e.clientX - r.x, 0),
      y: Math.max(e.clientY - r.y, 0),
      at: performance.now(),
    };
  };

  /**
   * Creates an instance of EntityPicker.
   * @param gl The WebGL2RenderingContext.
   * @param sceneTreeService The service managing the scene tree and entity selection.
   */
  constructor(
    gl: WebGL2RenderingContext,
    private sceneTreeService: SceneTreeService,
  ) {
    super(gl);
    this.pass = new PickPass(gl);
    this.soup = new TriangleSoup(gl);
    this.renderTexture = Texture.create(gl, 1024, 1024, null);

    this.shader = new Shader(
      gl,
      new ColorMaterial(),
      ShaderSources.frag.entity_picker,
    );
    this.shader.initialize();
    this.mesh.meshData = new MeshData([]);
    this.selection = sceneTreeService?.onEntitySelected.subscribe(
      (e) => (this.current = e ?? undefined),
    );
    (gl.canvas as HTMLCanvasElement).addEventListener?.(
      "mousedown",
      this.onMouseDown,
    );
  }

  /**
   * Cleans up resources when the behaviour is destroyed.
   */
  override destroy(): void {
    this.selection?.unsubscribe();
    (this._gl.canvas as HTMLCanvasElement).removeEventListener?.(
      "mousedown",
      this.onMouseDown,
    );
    this.reader?.destroy();
    this.pass.destroy();
    this.soup.destroy();
    super.destroy();
  }

  /** Something else took the press. */
  dropPress(): void {
    this.press = null;
  }

  /**
   * The main draw loop execution method.
   * Reads the pixel data if available and handles click detection logic.
   */
  override draw(): void {
    const pixel = this.reader?.poll();
    // The index is 24-bit: red is the low byte (the shader's encoding).
    if (pixel) this.applyPick(pixel[0] + pixel[1] * 256 + pixel[2] * 65536);

    const press = this.press;
    if (!press) return;
    // A press the gizmo took, or too old (the picker was not drawn meanwhile), is dropped.
    if (
      this.boundingBehaviour?.mouseClaimed ||
      performance.now() - press.at > 500
    ) {
      this.press = null;
      return;
    }
    const icon = this.iconAt?.(press.x, press.y);
    if (icon) {
      this.press = null;
      if (this.canSelectEntity() && icon !== this.current)
        this.sceneTreeService.onEntitySelected.emit(icon);
      return;
    }
    if (this.renderAndGetSelected(press.x, press.y)) this.press = null;
  }

  /**
   * Processes the entity ID returned from the pixel read.
   * @param id The entity index under the mouse (0 for none).
   */
  private applyPick(id: number): void {
    // The gizmo took the click meanwhile (its handle was under the mouse).
    if (this.boundingBehaviour?.mouseClaimed) return;
    const obs = this.pickedFrom;
    // The gizmo follows the selection (the editor sets it on onEntitySelected).
    this.selectedEntityId = id;
    if (!this.canSelectEntity()) return;
    let selectedEntity = id > 0 ? obs[id - 1] : undefined;
    // A terrain's chunks are made by it: clicking one selects the terrain.
    if (selectedEntity?.transient)
      selectedEntity =
        selectedEntity.transform.parent?.parentEntity ?? undefined;
    // A part of a prefab instance selects the instance first; once something
    // of that instance is selected, clicks pick its parts (like Unity).
    const instance = PrefabInstances.rootOf(selectedEntity);
    if (instance && PrefabInstances.rootOf(this.current) !== instance)
      selectedEntity = instance;
    if (selectedEntity === this.current) return;
    this.sceneTreeService.onEntitySelected.emit(selectedEntity);
  }

  /**
   * Checks if the current user input allows for entity selection.
   * @returns True if selection is permitted, false otherwise.
   */
  private canSelectEntity(): boolean {
    return (
      (this.dontNeedControlToSelect || Keybord.keyDown["control"]) &&
      !!this.sceneTreeService
    );
  }

  /**
   * Draws the picking pass and asks for the pixel at (x, y), in canvas pixels
   * (applyPick takes it when it lands). False when it could not yet.
   * @param x The X coordinate in canvas pixels.
   * @param y The Y coordinate in canvas pixels.
   * @returns True if the rendering pass was successfully initiated, false otherwise.
   */
  public renderAndGetSelected(
    x = Mouse.mousePosition.x,
    y = Mouse.mousePosition.y,
  ): boolean {
    if (!this.shader?.shaderProgram) return false;
    if (!this._initialized) super.initialize();
    this.reader ??= new AsyncPixelReader(this._gl);
    if (this.reader.busy) return false;

    this.refreshTexture();
    this.pass.begin(this.renderTexture.glTexture!, this.width, this.height);
    // Its own state, not what the last draw left: without the depth test the
    // last object drawn (a terrain's chunks) would win over nearer ones, and
    // blending would mix the ids.
    const gl = this._gl;
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LESS);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);

    const obs = (this.parent as Scene)?.objects;

    if (!obs) {
      this.pass.end();
      return true;
    }
    this.pickedFrom = obs.slice();

    const shader = this.shader;
    shader.use();

    const pickable = PickOrder.of(obs, (ob) => {
      // Hidden and locked entities are not picked: the click goes to what is behind.
      if (!ob.show || this.skip?.(ob)) return undefined;
      const renderer = ob.getBehaviour(RendererBehaviour);
      // Texts and interfaces in the world, by the rectangle they take.
      if (!renderer) return WorldPanel.corners(ob) ? ob.getBehaviour(DrawableBehaviour) : undefined;
      // Trees, grass and rocks are many instances of a mesh: drawn once, without
      // them, it would be a stray one at the terrain's origin. The click goes to
      // the terrain they stand on.
      if (ob.transient && renderer instanceof InstancedMeshRendererBehaviour) return undefined;
      // Particles are picked by their icon.
      if (renderer instanceof ParticleSystemBehaviour) return undefined;
      return renderer.shader?.shaderProgram && renderer.gpuMesh.ready ? renderer : undefined;
    });

    let flat = false;
    for (const item of pickable) {
      // 2D is drawn over what is drawn before it, whatever its depth (as in the game).
      if (item.flat !== flat) {
        flat = item.flat;
        gl.depthFunc(flat ? gl.LEQUAL : gl.LESS);
        gl.depthMask(!flat);
      }
      this.drawPick(item);
    }
    gl.depthFunc(gl.LESS);
    gl.depthMask(true);

    this.drawGizmos(obs);
    this.shader.setFloat("u_entity_id", 0);

    // The pixel under the mouse, read without waiting for the GPU.
    this.reader.request(x, this.height - y);

    this.pass.end();
    return true;
  }

  /** Draws one renderer of the pass in its id's colour. */
  private drawPick(item: PickItem<SceneEntity>): void {
    const shader = this.shader!, { renderer, entity } = item;
    shader.setFloat("u_entity_id", item.id);
    this.setMatrices(entity.transform);
    if (renderer instanceof RendererBehaviour) return this.drawMesh(renderer, item.alphaTest);
    const corners = WorldPanel.corners(entity);
    shader.setInt("u_alphaTest", 0);
    if (corners) PanelQuad.draw(this.soup, this.positionAttribute(), corners);
  }

  /** Moves what is drawn next in depth, as its renderer does in the scene. */
  private pushDepth(factor: number, units: number): void {
    if (!factor && !units) return;
    this._gl.enable(this._gl.POLYGON_OFFSET_FILL);
    this._gl.polygonOffset(factor, units);
  }

  /** The gizmos of scripts, that hide and are hidden as meshes are. */
  private drawGizmos(objects: readonly SceneEntity[]): void {
    const gizmos = this.gizmos?.() ?? [], shader = this.shader!, world = mat4.create();
    if (!gizmos.length) return;
    shader.setMat4(ShaderUniformsEnum.U_MODEL_MATRIX, world);
    shader.setMat4("u_worldMatrix", world);
    shader.setInt("u_alphaTest", 0);
    for (const { entity, corners } of gizmos) {
      if (this.skip?.(entity)) continue;
      shader.setFloat("u_entity_id", objects.indexOf(entity) + 1);
      this.soup.draw(this.positionAttribute(), corners);
    }
  }

  private positionAttribute(): number {
    return this._gl.getAttribLocation(this.shader!.shaderProgram!, ShaderUniformsEnum.A_POSITION);
  }

  /** Draws a renderer's mesh, but for its clear pixels when it has them. */
  private drawMesh(renderer: RendererBehaviour, alphaTest: boolean): void {
    const gl = this._gl, shader = this.shader!, { gpuMesh } = renderer;
    const material = renderer.shader!.material as UnlitMaterial;
    const texture = alphaTest && gpuMesh.buffers.uv ? material?.mainTex : undefined;
    if (texture?.glTexture) {
      shader.setTexture("u_mainTex", texture, 0);
      shader.setVec2("u_uvScale", [material.uvScale.x, material.uvScale.y]);
      shader.setVec2("u_uvOffset", [material.uvOffset.x, material.uvOffset.y]);
    }
    shader.setInt("u_alphaTest", texture?.glTexture ? 1 : 0);
    gpuMesh.bind(shader.shaderProgram!);
    // The renderer's own count and index type (a terrain chunk's are
    // its level of detail's, in 32 bits).
    this.pushDepth(renderer.depthOffsetFactor, renderer.depthOffsetUnits);
    gl.drawElements(gl.TRIANGLES, renderer.indexCount, gpuMesh.indexType, 0);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gpuMesh.unbind();
  }

  /**
   * Refreshes the rendering texture if the viewport dimensions have changed.
   */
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

  /**
   * Sets the model and world matrices for the shader uniform.
   * @param transform The Transform object containing the matrices.
   */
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
