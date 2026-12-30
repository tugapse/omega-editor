import { GizmoTarget } from './gizmo-target';
import {
  BoundingBox,
  Camera,
  CanvasViewport,
  Color,
  ColorMaterial,
  Colors,
  DepthFunction,
  DrawTools,
  SceneEntity,
  Keybord,
  MeshData,
  Mouse,
  OffscreenPass,
  RendererBehaviour,
  Shader,
  ShaderSources,
  TerrainBehaviour,
  ShaderUniformsEnum,
  Texture,
  Transform,
  Vector3,
} from "omega-game-engine";
import { mat4, vec3 } from "gl-matrix";
import { ConeHelper } from "./cone.helper";
import { GizmoMode } from "./gizmo-mode.enum";
import { EditorService } from "@editor/core/editor.service";
import { AsyncPixelReader } from "../scene-editor/async-pixel-reader";
import { PlaneHelper } from "../scene-editor/plane.helper";
import { ScaleBoxHelper } from "../scene-editor/scale-box.helper";
import { TorusHelper } from "../scene-editor/torus.helper";
import { TransformSpace } from "../scene-editor/transform-space.enum";
import { TerrainStitcher } from "@editor/terrain/creation/terrain-stitcher";
import { TerrainPlacement } from "@editor/terrain/creation/terrain-placement";
import { GizmoScale } from "./gizmo-scale";
import { GizmoAxes } from "./drag/gizmo-axes";
import { GizmoDrag } from "./drag/gizmo-drag";
import { DEFAULT_SNAP, GizmoSnap, SnapSettings } from "./drag/gizmo-snap";
import { SnapKey } from "./drag/snap-key";
import { GizmoView, ScreenPoint } from "./drag/gizmo-view";
import { ROTATE_RING_RADIUS, RotateDrag } from "./drag/rotate-drag";
import { ScaleDrag } from "./drag/scale-drag";
import { TranslateDrag } from "./drag/translate-drag";

/**
 * @class GizmosBoxBehaviour
 * @description Manages the visual representation and interactive manipulation (translation, rotation, scaling)
 * of selected entities within the scene editor. It handles mouse picking, drag operations, and visual feedback
 * for bounding boxes and gizmos.
 */
export class GizmosBoxBehaviour extends RendererBehaviour {
  public selectedBoundingBoxColor: Color = Colors.gray;
  public selectedBoundingBoxLineWidth = 3.0;
  public selectedBoundingBox!: BoundingBox | null;
  /** The mesh that box was measured from. */
  private boxedMesh: MeshData | null = null;
  private selectedEntity!: SceneEntity;

  /** The steps of a drag while Ctrl is held. */
  public snapSteps: SnapSettings = { ...DEFAULT_SNAP };

  private gizmoMode: GizmoMode = GizmoMode.Translate;
  private transformSpace: TransformSpace = TransformSpace.Local;

  private activeHandle: string | null = null;
  private hoveredHandle: string | null = null;

  private dragStartEntityPosition = vec3.create();

  /** The pixel where the active handle was pressed. */
  private pressedAt: ScreenPoint = { x: 0, y: 0 };
  /** Reads the picking pixel without stalling on the GPU. */
  private pixelReader?: AsyncPixelReader;
  private lastHoverMouseX = -1;
  private lastHoverMouseY = -1;

  /** The drag in progress, once the mouse moved enough. */
  private drag: GizmoDrag | null = null;
  private dragThreshold = 3;

  private gizmoSize = 1.0;
  private gizmoScale = 1.5;
  private handlePointSize = 30.0;

  private coneHelper: ConeHelper;
  private planeHelper: PlaneHelper;

  private visualTorusHelper: TorusHelper;
  private pickingTorusHelper: TorusHelper;
  private scaleBoxHelper: ScaleBoxHelper;

  private readonly tools: DrawTools;
  private readonly pickingPass: OffscreenPass;
  private pickingTexture: Texture;
  private pickingShader: Shader;

  private readonly HANDLE_ID_TRANSLATE_X = 1;
  private readonly HANDLE_ID_TRANSLATE_Y = 2;
  private readonly HANDLE_ID_TRANSLATE_Z = 3;
  private readonly HANDLE_ID_SCALE_X = 4;
  private readonly HANDLE_ID_SCALE_Y = 5;
  private readonly HANDLE_ID_SCALE_Z = 6;
  private readonly HANDLE_ID_ROTATE_X = 7;
  private readonly HANDLE_ID_ROTATE_Y = 8;
  private readonly HANDLE_ID_ROTATE_Z = 9;

  private readonly HANDLE_ID_TRANSLATE_XY = 10;
  private readonly HANDLE_ID_TRANSLATE_XZ = 11;
  private readonly HANDLE_ID_TRANSLATE_YZ = 12;

  public mouseClaimed = false;
  /** A handle was pressed and let go without a drag: the click may be for what is behind it. */
  public clicked?: (at: ScreenPoint) => void;
  /** Moves what is dragged its own way, instead of just putting it there; false when it is not its to move. */
  public place?: (transform: Transform, position: vec3) => boolean;

  override shader: Shader;
  public hoveredBoundingBoxColor: Color = Colors.grey;
  public hoveredBoundingBoxLineWidth = 1.0;
  public hoveredBoundingBox!: BoundingBox | null;
  private hoveredEntity!: SceneEntity;

  private readonly _origin = new Vector3(0, 0, 0);
  private readonly _gizmoTransform = mat4.create();
  private readonly _tempMatrix1 = mat4.create();

  private readonly _xEndVec = vec3.create();
  private readonly _yEndVec = vec3.create();
  private readonly _zEndVec = vec3.create();

  private readonly _xEnd = new Vector3(0, 0, 0);
  private readonly _yEnd = new Vector3(0, 0, 0);
  private readonly _zEnd = new Vector3(0, 0, 0);

  private readonly _p1 = new Vector3(0, 0, 0);
  private readonly _p2 = new Vector3(0, 0, 0);

  private readonly _pickingPixel = new Uint8Array(4);




  private readonly _bbTopLeftFar = new Vector3(0, 0, 0);
  private readonly _bbTopLeftNear = new Vector3(0, 0, 0);
  private readonly _bbBottomLeftFar = new Vector3(0, 0, 0);
  private readonly _bbBottomLeftNear = new Vector3(0, 0, 0);
  private readonly _bbTopRightFar = new Vector3(0, 0, 0);
  private readonly _bbTopRightNear = new Vector3(0, 0, 0);
  private readonly _bbBottomRightFar = new Vector3(0, 0, 0);
  private readonly _bbBottomRightNear = new Vector3(0, 0, 0);

  /**
   * @constructor
   * @param {WebGL2RenderingContext} gl The WebGL2 rendering context.
   * @param {EditorService} editorService The service providing editor state management.
   */
  constructor(
    gl: WebGL2RenderingContext,
    private editorService: EditorService,
  ) {
    super(gl);
    this.tools = new DrawTools(gl);
    this.pickingPass = new OffscreenPass(gl);
    const material = new ColorMaterial();
    this.shader = new Shader(this._gl, material);
    this.shader!.initialize();

    this.pickingShader = new Shader(
      this._gl,
      new ColorMaterial(),
      ShaderSources.frag.entity_picker,
    );
    this.pickingShader.initialize();

    this.pickingTexture = Texture.create(
      gl,
      CanvasViewport.rendererWidth,
      CanvasViewport.rendererHeight,
      null,
    );

    this.coneHelper = new ConeHelper(gl);
    this.planeHelper = new PlaneHelper(gl);

    // Thin tube for elegant rendering, very fat tube for foolproof mouse picking
    this.visualTorusHelper = new TorusHelper(gl, 1.0, 0.02);
    this.pickingTorusHelper = new TorusHelper(gl, 1.0, 0.08);
    this.scaleBoxHelper = new ScaleBoxHelper(gl);

    this.depthMode = DepthFunction.LessOrEqual;

    this.createMesh();
    SnapKey.listen();

    this.editorService.gizmoMode.subscribe((mode) => {
      this.gizmoMode = mode;
    });

    this.editorService.transformSpace.subscribe((space) => {
      this.transformSpace = space;
    });
  }

  /**
   * @method createMesh
   * @description Placeholder for mesh creation logic.
   */
  protected createMesh() {}

  /**
   * @method setTargetEntity
   * @description Sets the entity whose bounding box and gizmos should be displayed.
   * @param {SceneEntity | null} entity The entity to select, or null to deselect.
   */
  public setTargetEntity(entity: SceneEntity | null) {
    if (entity == null || !GizmoTarget.isInWorld(entity)) {
      this.selectedBoundingBox = null;
      this.selectedEntity = null as any;
      this.activeHandle = null;
      return;
    }
    this.selectedEntity = entity;
    this.boxSelected();
  }

  /** Measures the box of the selected entity. */
  private boxSelected(): void {
    this.boxedMesh = GizmoTarget.mesh(this.selectedEntity);
    this.selectedBoundingBox = MeshData.getBoundingBox(GizmoTarget.vertices(this.selectedEntity));
  }

  /**
   * @method setHoveredEntity
   * @description Sets the entity that is currently being hovered over, updating its bounding box visualization.
   * @param {SceneEntity | null} entity The entity to hover over, or null to clear hover state.
   */
  public setHoveredEntity(entity: SceneEntity | null) {
    if (entity == null) {
      this.hoveredBoundingBox = null;
      this.hoveredEntity = null as any;
      this.hoveredHandle = null;
      return;
    }
    const box = MeshData.getBoundingBox(GizmoTarget.vertices(entity));
    this.hoveredBoundingBox = box;
    this.hoveredEntity = entity;
  }

  /**
   * @method draw
   * @description The main rendering loop function. Draws the selected entity's bounding box,
   * the gizmo for the selected entity, and the bounding box for the hovered entity.
   */
  public override draw(): void {
    if (!this.shader?.shaderProgram) return;
    if (!this._initialized) super.initialize();

    this.handleGizmoInteraction();

    this.shader!.use();
    this.setShaderVariables();

    // Its mesh may come after it is selected (undoing a deletion), or be another since (a prop saved again).
    if (this.selectedEntity && (!this.selectedBoundingBox || GizmoTarget.mesh(this.selectedEntity) !== this.boxedMesh)) this.boxSelected();
    if (this.selectedBoundingBox && this.selectedEntity) {
      this._gl.lineWidth(this.selectedBoundingBoxLineWidth);
      this.shader!.material.color.set(
        ...this.selectedBoundingBoxColor.toVec4(),
      );
      this.shader!.setMat4(
        ShaderUniformsEnum.U_MODEL_MATRIX,
        this.selectedEntity.transform.modelMatrix,
      );
      this.setMatrices(this.selectedEntity.transform);
      this.drawBoundingBox(this.selectedBoundingBox);
    }

    if (this.selectedEntity) {
      this.drawGizmo();
    }

    if (this.hoveredBoundingBox && this.hoveredEntity) {
      this._gl.lineWidth(this.hoveredBoundingBoxLineWidth);
      this.shader.material.color.set(...this.hoveredBoundingBoxColor.toVec4());
      this.shader.setMat4(
        ShaderUniformsEnum.U_MODEL_MATRIX,
        this.hoveredEntity.transform.modelMatrix,
      );
      this.setMatrices(this.hoveredEntity.transform);
      this.drawBoundingBox(this.hoveredBoundingBox);
    }
    this._gl.lineWidth(1);
  }

  /**
   * @method updateEditor
   * @description Updates the behaviour based on elapsed time, primarily handling keyboard input for mode switching.
   * @param {number} elapsed The time elapsed since the last frame.
   */
  public override updateEditor(elapsed: number): void {
    this.handleKeyboardInput();
  }

  /**
   * @method handleKeyboardInput
   * @description Processes keyboard input to change the gizmo mode or transform space.
   */
  private handleKeyboardInput() {
    if (Keybord.keyDown["1"]) {
      this.gizmoMode = GizmoMode.Translate;
    }
    if (Keybord.keyDown["2"]) {
      this.gizmoMode = GizmoMode.Rotate;
    }
    if (Keybord.keyDown["3"]) {
      this.gizmoMode = GizmoMode.Scale;
    }

    if (Keybord.keyUp["t"]) {
      this.transformSpace =
        this.transformSpace === TransformSpace.World
          ? TransformSpace.Local
          : TransformSpace.World;
      this.editorService.setTransformSpace(this.transformSpace);
    }
  }

  /**
   * @method drawGizmo
   * @description Renders the active gizmo based on the current `gizmoMode`.
   * @param {mat4} gizmoTransform The transformation matrix for the gizmo.
   */
  private drawGizmo() {
    if (!this.shader?.shaderProgram) return;
    this._gl.lineWidth(3);
    this._gl.clear(this._gl.DEPTH_BUFFER_BIT);

    this.updateGizmoTransform();

    switch (this.gizmoMode) {
      case "translate":
        this.drawTranslateGizmo(this._gizmoTransform);
        break;
      case "scale":
        this.drawScaleGizmo(this._gizmoTransform);
        break;
      case "rotate":
        this.drawRotateGizmo(this._gizmoTransform);
        break;
      default:
        this.drawTranslateGizmo(this._gizmoTransform);
        break;
    }

    this._gl.lineWidth(1);
  }

  /**
   * @method drawTranslateGizmo
   * @description Draws the translation gizmo, including 1D arrows and 2D planes.
   * @param {mat4} gizmoTransform The transformation matrix for the gizmo.
   */
  private drawTranslateGizmo(gizmoTransform: mat4) {
    const origin = this._origin;

    // --- 1D Arrows ---
    const xColor =
      this.activeHandle === "x" || this.hoveredHandle === "translateX"
        ? Colors.yellow
        : Colors.red;
    this.shader!.material.color.set(...xColor.toVec4());
    this.shader!.loadDataIntoShader();
    this.setMatrices(
      this.selectedEntity.transform,
      gizmoTransform,
      this.shader,
    );
    vec3.set(this._xEndVec, this.gizmoSize, 0, 0);
    this._xEnd.x = this.gizmoSize;
    this._xEnd.y = 0;
    this._xEnd.z = 0;
    this.tools.line(this, origin.vector, this._xEnd.vector);
    mat4.copy(this._tempMatrix1, gizmoTransform);
    mat4.translate(this._tempMatrix1, this._tempMatrix1, this._xEndVec);
    mat4.rotateZ(this._tempMatrix1, this._tempMatrix1, -Math.PI / 2);
    mat4.scale(this._tempMatrix1, this._tempMatrix1, [
      this.gizmoScale,
      this.gizmoScale,
      this.gizmoScale,
    ]);
    this.setMatrices(
      this.selectedEntity.transform,
      this._tempMatrix1,
      this.shader,
    );
    this.coneHelper.draw(this.shader);

    const yColor =
      this.activeHandle === "y" || this.hoveredHandle === "translateY"
        ? Colors.yellow
        : Colors.green;
    this.shader!.material.color.set(...yColor.toVec4());
    this.shader!.loadDataIntoShader();
    this.setMatrices(
      this.selectedEntity.transform,
      gizmoTransform,
      this.shader,
    );
    vec3.set(this._yEndVec, 0, this.gizmoSize, 0);
    this._yEnd.x = 0;
    this._yEnd.y = this.gizmoSize;
    this._yEnd.z = 0;
    this.tools.line(this, origin.vector, this._yEnd.vector);
    mat4.copy(this._tempMatrix1, gizmoTransform);
    mat4.translate(this._tempMatrix1, this._tempMatrix1, this._yEndVec);
    mat4.scale(this._tempMatrix1, this._tempMatrix1, [
      this.gizmoScale,
      this.gizmoScale,
      this.gizmoScale,
    ]);
    this.setMatrices(
      this.selectedEntity.transform,
      this._tempMatrix1,
      this.shader,
    );
    this.coneHelper.draw(this.shader);

    const zColor =
      this.activeHandle === "z" || this.hoveredHandle === "translateZ"
        ? Colors.yellow
        : Colors.blue;
    this.shader!.material.color.set(...zColor.toVec4());
    this.shader!.loadDataIntoShader();
    this.setMatrices(
      this.selectedEntity.transform,
      gizmoTransform,
      this.shader,
    );
    vec3.set(this._zEndVec, 0, 0, this.gizmoSize);
    this._zEnd.x = 0;
    this._zEnd.y = 0;
    this._zEnd.z = this.gizmoSize;
    this.tools.line(this, origin.vector, this._zEnd.vector);
    mat4.copy(this._tempMatrix1, gizmoTransform);
    mat4.translate(this._tempMatrix1, this._tempMatrix1, this._zEndVec);
    mat4.rotateX(this._tempMatrix1, this._tempMatrix1, Math.PI / 2);
    mat4.scale(this._tempMatrix1, this._tempMatrix1, [
      this.gizmoScale,
      this.gizmoScale,
      this.gizmoScale,
    ]);
    this.setMatrices(
      this.selectedEntity.transform,
      this._tempMatrix1,
      this.shader,
    );
    this.coneHelper.draw(this.shader);

    // --- 2D Solid Planes ---
    const pSize = this.gizmoSize * 0.45;
    const offset = this.gizmoSize * 0.1;

    this._gl.disable(this._gl.CULL_FACE);
    this._gl.enable(this._gl.BLEND);
    this._gl.blendFunc(this._gl.SRC_ALPHA, this._gl.ONE_MINUS_SRC_ALPHA);

    // 1. XY Plane (Blue Tone - Perpendicular to Z)
    const xyHover =
      this.activeHandle === "translateXY" ||
      this.hoveredHandle === "translateXY";
    const xyC = (xyHover ? Colors.yellow : Colors.blue).toVec4();
    this.shader!.material.color.set(
      xyC[0],
      xyC[1],
      xyC[2],
      xyHover ? 0.8 : 0.3,
    );
    this.shader!.loadDataIntoShader();
    mat4.copy(this._tempMatrix1, gizmoTransform);
    mat4.translate(this._tempMatrix1, this._tempMatrix1, [offset, offset, 0]);
    mat4.scale(this._tempMatrix1, this._tempMatrix1, [pSize, pSize, 1]);
    this.setMatrices(
      this.selectedEntity.transform,
      this._tempMatrix1,
      this.shader,
    );
    this.planeHelper.drawSolid(this.shader);

    this.shader!.material.color.set(
      xyC[0],
      xyC[1],
      xyC[2],
      xyHover ? 1.0 : 0.6,
    );
    this.shader!.loadDataIntoShader();
    this.planeHelper.drawLines(this.shader);

    // 2. XZ Plane (Green Tone - Perpendicular to Y)
    const xzHover =
      this.activeHandle === "translateXZ" ||
      this.hoveredHandle === "translateXZ";
    const xzC = (xzHover ? Colors.yellow : Colors.green).toVec4();
    this.shader!.material.color.set(
      xzC[0],
      xzC[1],
      xzC[2],
      xzHover ? 0.8 : 0.3,
    );
    this.shader!.loadDataIntoShader();
    mat4.copy(this._tempMatrix1, gizmoTransform);
    mat4.translate(this._tempMatrix1, this._tempMatrix1, [offset, 0, offset]);
    mat4.rotateX(this._tempMatrix1, this._tempMatrix1, Math.PI / 2);
    mat4.scale(this._tempMatrix1, this._tempMatrix1, [pSize, pSize, 1]);
    this.setMatrices(
      this.selectedEntity.transform,
      this._tempMatrix1,
      this.shader,
    );
    this.planeHelper.drawSolid(this.shader);

    this.shader!.material.color.set(
      xzC[0],
      xzC[1],
      xzC[2],
      xzHover ? 1.0 : 0.6,
    );
    this.shader!.loadDataIntoShader();
    this.planeHelper.drawLines(this.shader);

    // 3. YZ Plane (Red Tone - Perpendicular to X)
    const yzHover =
      this.activeHandle === "translateYZ" ||
      this.hoveredHandle === "translateYZ";
    const yzC = (yzHover ? Colors.yellow : Colors.red).toVec4();
    this.shader!.material.color.set(
      yzC[0],
      yzC[1],
      yzC[2],
      yzHover ? 0.8 : 0.3,
    );
    this.shader!.loadDataIntoShader();
    mat4.copy(this._tempMatrix1, gizmoTransform);
    mat4.translate(this._tempMatrix1, this._tempMatrix1, [0, offset, offset]);
    mat4.rotateY(this._tempMatrix1, this._tempMatrix1, -Math.PI / 2);
    mat4.scale(this._tempMatrix1, this._tempMatrix1, [pSize, pSize, 1]);
    this.setMatrices(
      this.selectedEntity.transform,
      this._tempMatrix1,
      this.shader,
    );
    this.planeHelper.drawSolid(this.shader);

    this.shader!.material.color.set(
      yzC[0],
      yzC[1],
      yzC[2],
      yzHover ? 1.0 : 0.6,
    );
    this.shader!.loadDataIntoShader();
    this.planeHelper.drawLines(this.shader);

    this._gl.disable(this._gl.BLEND);
    this._gl.enable(this._gl.CULL_FACE);
  }

  /**
   * @method drawScaleGizmo
   * @description Draws the scaling gizmo, showing three axes represented by scale boxes.
   * @param {mat4} gizmoTransform The transformation matrix for the gizmo.
   */
  private drawScaleGizmo(gizmoTransform: mat4) {
    const origin = this._origin;
    const boxScale = this.gizmoSize * 0.15; // Clean, constant visual size

    // X-Axis (Red)
    const xColor =
      this.activeHandle === "scaleX" || this.hoveredHandle === "scaleX"
        ? Colors.yellow
        : Colors.red;
    this.shader!.material.color.set(...xColor.toVec4());
    this.shader!.loadDataIntoShader();
    this.setMatrices(
      this.selectedEntity.transform,
      gizmoTransform,
      this.shader,
    );
    vec3.set(this._xEndVec, this.gizmoSize, 0, 0);
    this._xEnd.x = this.gizmoSize;
    this._xEnd.y = 0;
    this._xEnd.z = 0;
    this.tools.line(this, origin.vector, this._xEnd.vector);

    mat4.copy(this._tempMatrix1, gizmoTransform);
    mat4.translate(this._tempMatrix1, this._tempMatrix1, this._xEndVec);
    mat4.scale(this._tempMatrix1, this._tempMatrix1, [
      boxScale,
      boxScale,
      boxScale,
    ]);
    this.setMatrices(
      this.selectedEntity.transform,
      this._tempMatrix1,
      this.shader,
    );
    this.scaleBoxHelper.draw(this.shader);

    // Y-Axis (Green)
    const yColor =
      this.activeHandle === "scaleY" || this.hoveredHandle === "scaleY"
        ? Colors.yellow
        : Colors.green;
    this.shader!.material.color.set(...yColor.toVec4());
    this.shader!.loadDataIntoShader();
    this.setMatrices(
      this.selectedEntity.transform,
      gizmoTransform,
      this.shader!,
    );
    vec3.set(this._yEndVec, 0, this.gizmoSize, 0);
    this._yEnd.x = 0;
    this._yEnd.y = this.gizmoSize;
    this._yEnd.z = 0;
    this.tools.line(this, origin.vector, this._yEnd.vector);

    mat4.copy(this._tempMatrix1, gizmoTransform);
    mat4.translate(this._tempMatrix1, this._tempMatrix1, this._yEndVec);
    mat4.scale(this._tempMatrix1, this._tempMatrix1, [
      boxScale,
      boxScale,
      boxScale,
    ]);
    this.setMatrices(
      this.selectedEntity.transform,
      this._tempMatrix1,
      this.shader,
    );
    this.scaleBoxHelper.draw(this.shader);

    // Z-Axis (Blue)
    const zColor =
      this.activeHandle === "scaleZ" || this.hoveredHandle === "scaleZ"
        ? Colors.yellow
        : Colors.blue;
    this.shader!.material.color.set(...zColor.toVec4());
    this.shader!.loadDataIntoShader();
    this.setMatrices(
      this.selectedEntity.transform,
      gizmoTransform,
      this.shader!,
    );
    vec3.set(this._zEndVec, 0, 0, this.gizmoSize);
    this._zEnd.x = 0;
    this._zEnd.y = 0;
    this._zEnd.z = this.gizmoSize;
    this.tools.line(this, origin.vector, this._zEnd.vector);

    mat4.copy(this._tempMatrix1, gizmoTransform);
    mat4.translate(this._tempMatrix1, this._tempMatrix1, this._zEndVec);
    mat4.scale(this._tempMatrix1, this._tempMatrix1, [
      boxScale,
      boxScale,
      boxScale,
    ]);
    this.setMatrices(
      this.selectedEntity.transform,
      this._tempMatrix1,
      this.shader,
    );
    this.scaleBoxHelper.draw(this.shader);
  }

  /**
   * @method drawRotateGizmo
   * @description Draws the rotation gizmo, showing three axes represented by tori.
   * @param {mat4} gizmoTransform The transformation matrix for the gizmo.
   */
  private drawRotateGizmo(gizmoTransform: mat4) {
    const gizmoSize = this.gizmoSize * ROTATE_RING_RADIUS;

    const xColor =
      this.activeHandle === "rotateX" || this.hoveredHandle === "rotateX"
        ? Colors.yellow
        : Colors.red;
    this.shader!.material.color.set(...xColor.toVec4());
    this.shader!.loadDataIntoShader();
    mat4.copy(this._tempMatrix1, gizmoTransform);
    mat4.rotateY(this._tempMatrix1, this._tempMatrix1, Math.PI / 2);
    mat4.scale(this._tempMatrix1, this._tempMatrix1, [
      gizmoSize,
      gizmoSize,
      gizmoSize,
    ]);
    this.setMatrices(
      this.selectedEntity.transform,
      this._tempMatrix1,
      this.shader!,
    );
    this.visualTorusHelper.draw(this.shader!);

    const yColor =
      this.activeHandle === "rotateY" || this.hoveredHandle === "rotateY"
        ? Colors.yellow
        : Colors.green;
    this.shader!.material.color.set(...yColor.toVec4());
    this.shader!.loadDataIntoShader();
    mat4.copy(this._tempMatrix1, gizmoTransform);
    mat4.rotateX(this._tempMatrix1, this._tempMatrix1, Math.PI / 2);
    mat4.scale(this._tempMatrix1, this._tempMatrix1, [
      gizmoSize,
      gizmoSize,
      gizmoSize,
    ]);
    this.setMatrices(
      this.selectedEntity.transform,
      this._tempMatrix1,
      this.shader!,
    );
    this.visualTorusHelper.draw(this.shader!);

    const zColor =
      this.activeHandle === "rotateZ" || this.hoveredHandle === "rotateZ"
        ? Colors.yellow
        : Colors.blue;
    this.shader!.material.color.set(...zColor.toVec4());
    this.shader!.loadDataIntoShader();
    mat4.copy(this._tempMatrix1, gizmoTransform);
    mat4.scale(this._tempMatrix1, this._tempMatrix1, [
      gizmoSize,
      gizmoSize,
      gizmoSize,
    ]);
    this.setMatrices(
      this.selectedEntity.transform,
      this._tempMatrix1,
      this.shader!,
    );
    this.visualTorusHelper.draw(this.shader!);
  }

  /**
   * @method handleGizmoInteraction
   * @description Manages the state machine for gizmo interaction: picking, hovering, and dragging.
   */
  private handleGizmoInteraction() {
    this.mouseClaimed = !!this.activeHandle;

    if (!this.selectedEntity) {
      this.activeHandle = null;
      this.hoveredHandle = null;
      this.drag = null;
      return;
    }

    const mouseMoved =
      this.lastHoverMouseX !== Mouse.mousePosition.x ||
      this.lastHoverMouseY !== Mouse.mousePosition.y;

    // A pick asked for earlier has landed: the handle under the mouse then.
    const picked = this.pixelReader?.poll();
    if (picked && !this.activeHandle) this.applyHoveredHandle(picked[0]);

    if (!this.activeHandle && mouseMoved && !this.pixelReader?.busy) {
      this.refreshTexture();
      this.pickingPass.begin(
        this.pickingTexture.glTexture!,
        this.pickingTexture.width,
        this.pickingTexture.height,
      );

      this.pickingShader.use();
      this.updateGizmoTransform();

      this.drawPickingGizmo(this._gizmoTransform);
      this.pickingPass.end();

      this.lastHoverMouseX = Mouse.mousePosition.x;
      this.lastHoverMouseY = Mouse.mousePosition.y;
    }

    if (Mouse.mouseButtonDown[0] && !this.activeHandle && this.hoveredHandle) {
      this.activeHandle = this.hoveredHandle;
      this.mouseClaimed = true;
      this.pressedAt = { ...Mouse.mousePosition };
    } else if (Mouse.mouseButtonDown[0] && this.activeHandle) {
      const mouse = Mouse.mousePosition;
      const view = new GizmoView(Camera.mainCamera);
      // Measured from the press, so a slow drag starts too.
      const moved = Math.hypot(mouse.x - this.pressedAt.x, mouse.y - this.pressedAt.y);
      if (!this.drag && moved > this.dragThreshold) this.drag = this.startDrag(view);
      this.drag?.moveTo(view, mouse, SnapKey.held ? new GizmoSnap(this.snapSteps) : null);
    } else if (!Mouse.mouseButtonDown[0]) {
      if (this.drag && this.activeHandle?.startsWith(GizmoMode.Translate))
        this.stitchDroppedTerrain();
      if (this.drag) this.editorService.sceneEdited.emit();
      else if (this.activeHandle) this.clicked?.(this.pressedAt);
      this.activeHandle = null;
      this.drag = null;
    }
  }

  /**
   * @method applyHoveredHandle
   * @description Maps a picked handle ID (number) to a string identifier used internally for interaction.
   * @param {number} handleId The ID returned from the picking texture.
   */
  private applyHoveredHandle(handleId: number): void {
    this.hoveredHandle = null;
    switch (handleId) {
      case this.HANDLE_ID_TRANSLATE_X:
        this.hoveredHandle = "translateX";
        break;
      case this.HANDLE_ID_TRANSLATE_Y:
        this.hoveredHandle = "translateY";
        break;
      case this.HANDLE_ID_TRANSLATE_Z:
        this.hoveredHandle = "translateZ";
        break;
      case this.HANDLE_ID_TRANSLATE_XY:
        this.hoveredHandle = "translateXY";
        break;
      case this.HANDLE_ID_TRANSLATE_XZ:
        this.hoveredHandle = "translateXZ";
        break;
      case this.HANDLE_ID_TRANSLATE_YZ:
        this.hoveredHandle = "translateYZ";
        break;
      case this.HANDLE_ID_SCALE_X:
        this.hoveredHandle = "scaleX";
        break;
      case this.HANDLE_ID_SCALE_Y:
        this.hoveredHandle = "scaleY";
        break;
      case this.HANDLE_ID_SCALE_Z:
        this.hoveredHandle = "scaleZ";
        break;
      case this.HANDLE_ID_ROTATE_X:
        this.hoveredHandle = "rotateX";
        break;
      case this.HANDLE_ID_ROTATE_Y:
        this.hoveredHandle = "rotateY";
        break;
      case this.HANDLE_ID_ROTATE_Z:
        this.hoveredHandle = "rotateZ";
        break;
    }
  }

  /**
   * Starts dragging the active handle, from where it was pressed.
   * @param view The view now.
   */
  private startDrag(view: GizmoView): GizmoDrag {
    const handle = this.activeHandle!;
    const { transform } = this.selectedEntity;
    const { pressedAt, transformSpace } = this;
    const axes = GizmoAxes.of(handle);
    if (handle.startsWith(GizmoMode.Scale))
      return new ScaleDrag(transform, pressedAt, view, transformSpace, axes[0]);
    if (handle.startsWith(GizmoMode.Rotate))
      return new RotateDrag(transform, pressedAt, view, transformSpace, axes[0]);
    vec3.copy(this.dragStartEntityPosition, transform.worldPosition);
    return new TranslateDrag(transform, pressedAt, view, transformSpace, axes, (position) =>
      this.snapTerrain(position),
      (position) => this.place?.(transform, position) ?? false,
    );
  }

  /**
   * @method drawPickingGizmo
   * @description Renders the gizmo using the picking shader to allow for mouse interaction detection.
   * @param {mat4} gizmoTransform The transformation matrix for the gizmo.
   * @returns {number} A placeholder return value (0).
   */
  private drawPickingGizmo(gizmoTransform: mat4): number {
    switch (this.gizmoMode) {
      case GizmoMode.Translate:
        const pSize = this.gizmoSize * 0.25;
        const offset = this.gizmoSize * 0.2;

        // --- 1D Arrows Picking ---
        mat4.copy(this._tempMatrix1, gizmoTransform);
        mat4.translate(this._tempMatrix1, this._tempMatrix1, [
          this.gizmoSize,
          0,
          0,
        ]);
        mat4.rotateZ(this._tempMatrix1, this._tempMatrix1, -Math.PI / 2);
        mat4.scale(this._tempMatrix1, this._tempMatrix1, [
          this.gizmoScale,
          this.gizmoScale,
          this.gizmoScale,
        ]);
        this.setMatrices(
          this.selectedEntity.transform,
          this._tempMatrix1,
          this.pickingShader,
        );
        this.pickingShader.setFloat("u_entity_id", this.HANDLE_ID_TRANSLATE_X);
        (this.pickingShader.material as ColorMaterial).color.set(
          this.HANDLE_ID_TRANSLATE_X / 255,
          0,
          0,
          1.0,
        );
        this.pickingShader.loadDataIntoShader();
        this.coneHelper.draw(this.pickingShader);

        mat4.copy(this._tempMatrix1, gizmoTransform);
        mat4.translate(this._tempMatrix1, this._tempMatrix1, [
          0,
          this.gizmoSize,
          0,
        ]);
        mat4.scale(this._tempMatrix1, this._tempMatrix1, [
          this.gizmoScale,
          this.gizmoScale,
          this.gizmoScale,
        ]);
        this.setMatrices(
          this.selectedEntity.transform,
          this._tempMatrix1,
          this.pickingShader,
        );
        this.pickingShader.setFloat("u_entity_id", this.HANDLE_ID_TRANSLATE_Y);
        (this.pickingShader.material as ColorMaterial).color.set(
          this.HANDLE_ID_TRANSLATE_Y / 255,
          0,
          0,
          1.0,
        );
        this.pickingShader.loadDataIntoShader();
        this.coneHelper.draw(this.pickingShader);

        mat4.copy(this._tempMatrix1, gizmoTransform);
        mat4.translate(this._tempMatrix1, this._tempMatrix1, [
          0,
          0,
          this.gizmoSize,
        ]);
        mat4.rotateX(this._tempMatrix1, this._tempMatrix1, Math.PI / 2);
        mat4.scale(this._tempMatrix1, this._tempMatrix1, [
          this.gizmoScale,
          this.gizmoScale,
          this.gizmoScale,
        ]);
        this.setMatrices(
          this.selectedEntity.transform,
          this._tempMatrix1,
          this.pickingShader,
        );
        this.pickingShader.setFloat("u_entity_id", this.HANDLE_ID_TRANSLATE_Z);
        (this.pickingShader.material as ColorMaterial).color.set(
          this.HANDLE_ID_TRANSLATE_Z / 255,
          0,
          0,
          1.0,
        );
        this.pickingShader.loadDataIntoShader();
        this.coneHelper.draw(this.pickingShader);

        // --- 2D Solid Planes Picking ---
        this._gl.disable(this._gl.CULL_FACE);

        // XY Plane
        mat4.copy(this._tempMatrix1, gizmoTransform);
        mat4.translate(this._tempMatrix1, this._tempMatrix1, [
          offset,
          offset,
          0,
        ]);
        mat4.scale(this._tempMatrix1, this._tempMatrix1, [pSize, pSize, 1]);
        this.setMatrices(
          this.selectedEntity.transform,
          this._tempMatrix1,
          this.pickingShader,
        );
        this.pickingShader.setFloat("u_entity_id", this.HANDLE_ID_TRANSLATE_XY);
        (this.pickingShader.material as ColorMaterial).color.set(
          this.HANDLE_ID_TRANSLATE_XY / 255,
          0,
          0,
          1.0,
        );
        this.pickingShader.loadDataIntoShader();
        this.planeHelper.drawSolid(this.pickingShader);

        // XZ Plane
        mat4.copy(this._tempMatrix1, gizmoTransform);
        mat4.translate(this._tempMatrix1, this._tempMatrix1, [
          offset,
          0,
          offset,
        ]);
        mat4.rotateX(this._tempMatrix1, this._tempMatrix1, Math.PI / 2);
        mat4.scale(this._tempMatrix1, this._tempMatrix1, [pSize, pSize, 1]);
        this.setMatrices(
          this.selectedEntity.transform,
          this._tempMatrix1,
          this.pickingShader,
        );
        this.pickingShader.setFloat("u_entity_id", this.HANDLE_ID_TRANSLATE_XZ);
        (this.pickingShader.material as ColorMaterial).color.set(
          this.HANDLE_ID_TRANSLATE_XZ / 255,
          0,
          0,
          1.0,
        );
        this.pickingShader.loadDataIntoShader();
        this.planeHelper.drawSolid(this.pickingShader);

        // YZ Plane
        mat4.copy(this._tempMatrix1, gizmoTransform);
        mat4.translate(this._tempMatrix1, this._tempMatrix1, [
          0,
          offset,
          offset,
        ]);
        mat4.rotateY(this._tempMatrix1, this._tempMatrix1, -Math.PI / 2);
        mat4.scale(this._tempMatrix1, this._tempMatrix1, [pSize, pSize, 1]);
        this.setMatrices(
          this.selectedEntity.transform,
          this._tempMatrix1,
          this.pickingShader,
        );
        this.pickingShader.setFloat("u_entity_id", this.HANDLE_ID_TRANSLATE_YZ);
        (this.pickingShader.material as ColorMaterial).color.set(
          this.HANDLE_ID_TRANSLATE_YZ / 255,
          0,
          0,
          1.0,
        );
        this.pickingShader.loadDataIntoShader();
        this.planeHelper.drawSolid(this.pickingShader);

        this._gl.enable(this._gl.CULL_FACE);
        break;

      // Replace the Scale block inside drawPickingGizmo()
      case GizmoMode.Scale:
        const sSize = this.gizmoSize * 0.25; // Fatter scale for foolproof picking

        mat4.copy(this._tempMatrix1, gizmoTransform);
        mat4.translate(this._tempMatrix1, this._tempMatrix1, [
          this.gizmoSize,
          0,
          0,
        ]);
        mat4.scale(this._tempMatrix1, this._tempMatrix1, [sSize, sSize, sSize]);
        this.setMatrices(
          this.selectedEntity.transform,
          this._tempMatrix1,
          this.pickingShader,
        );
        this.pickingShader.setFloat("u_entity_id", this.HANDLE_ID_SCALE_X);
        (this.pickingShader.material as ColorMaterial).color.set(
          this.HANDLE_ID_SCALE_X / 255,
          0,
          0,
          1,
        );
        this.pickingShader.loadDataIntoShader();
        this.scaleBoxHelper.draw(this.pickingShader);

        mat4.copy(this._tempMatrix1, gizmoTransform);
        mat4.translate(this._tempMatrix1, this._tempMatrix1, [
          0,
          this.gizmoSize,
          0,
        ]);
        mat4.scale(this._tempMatrix1, this._tempMatrix1, [sSize, sSize, sSize]);
        this.setMatrices(
          this.selectedEntity.transform,
          this._tempMatrix1,
          this.pickingShader,
        );
        this.pickingShader.setFloat("u_entity_id", this.HANDLE_ID_SCALE_Y);
        (this.pickingShader.material as ColorMaterial).color.set(
          this.HANDLE_ID_SCALE_Y / 255,
          0,
          0,
          1,
        );
        this.pickingShader.loadDataIntoShader();
        this.scaleBoxHelper.draw(this.pickingShader);

        mat4.copy(this._tempMatrix1, gizmoTransform);
        mat4.translate(this._tempMatrix1, this._tempMatrix1, [
          0,
          0,
          this.gizmoSize,
        ]);
        mat4.scale(this._tempMatrix1, this._tempMatrix1, [sSize, sSize, sSize]);
        this.setMatrices(
          this.selectedEntity.transform,
          this._tempMatrix1,
          this.pickingShader,
        );
        this.pickingShader.setFloat("u_entity_id", this.HANDLE_ID_SCALE_Z);
        (this.pickingShader.material as ColorMaterial).color.set(
          this.HANDLE_ID_SCALE_Z / 255,
          0,
          0,
          1,
        );
        this.pickingShader.loadDataIntoShader();
        this.scaleBoxHelper.draw(this.pickingShader);
        break;

      case GizmoMode.Rotate:
        const gizmoSize = this.gizmoSize * ROTATE_RING_RADIUS;

        mat4.copy(this._tempMatrix1, gizmoTransform);
        mat4.rotateY(this._tempMatrix1, this._tempMatrix1, Math.PI / 2);
        mat4.scale(this._tempMatrix1, this._tempMatrix1, [
          gizmoSize,
          gizmoSize,
          gizmoSize,
        ]);
        this.setMatrices(
          this.selectedEntity.transform,
          this._tempMatrix1,
          this.pickingShader,
        );
        this.pickingShader.setFloat("u_entity_id", this.HANDLE_ID_ROTATE_X);
        (this.pickingShader.material as ColorMaterial).color.set(
          this.HANDLE_ID_ROTATE_X / 255,
          0,
          0,
          1,
        );
        this.pickingShader.loadDataIntoShader();
        this.pickingTorusHelper.draw(this.pickingShader);

        mat4.copy(this._tempMatrix1, gizmoTransform);
        mat4.rotateX(this._tempMatrix1, this._tempMatrix1, Math.PI / 2);
        mat4.scale(this._tempMatrix1, this._tempMatrix1, [
          gizmoSize,
          gizmoSize,
          gizmoSize,
        ]);
        this.setMatrices(
          this.selectedEntity.transform,
          this._tempMatrix1,
          this.pickingShader,
        );
        this.pickingShader.setFloat("u_entity_id", this.HANDLE_ID_ROTATE_Y);
        (this.pickingShader.material as ColorMaterial).color.set(
          this.HANDLE_ID_ROTATE_Y / 255,
          0,
          0,
          1,
        );
        this.pickingShader.loadDataIntoShader();
        this.pickingTorusHelper.draw(this.pickingShader);

        mat4.copy(this._tempMatrix1, gizmoTransform);
        mat4.scale(this._tempMatrix1, this._tempMatrix1, [
          gizmoSize,
          gizmoSize,
          gizmoSize,
        ]);
        this.setMatrices(
          this.selectedEntity.transform,
          this._tempMatrix1,
          this.pickingShader,
        );
        this.pickingShader.setFloat("u_entity_id", this.HANDLE_ID_ROTATE_Z);
        (this.pickingShader.material as ColorMaterial).color.set(
          this.HANDLE_ID_ROTATE_Z / 255,
          0,
          0,
          1,
        );
        this.pickingShader.loadDataIntoShader();
        this.pickingTorusHelper.draw(this.pickingShader);
        break;
    }

    // Read back without waiting for the GPU; updateEditor picks the value up when it lands.
    this.pixelReader ??= new AsyncPixelReader(this._gl);
    this.pixelReader.request(
      Mouse.mousePosition.x,
      this.pickingTexture.height - Mouse.mousePosition.y,
    );
    return 0;
  }

  /**
   * @method snapTerrain
   * @description Adjusts the entity's position to snap to adjacent terrain footprints if Alt key is held.
   * @param {vec3} position The current position vector to potentially snap.
   */
  private snapTerrain(position: vec3): void {
    const terrain = this.selectedEntity?.getBehaviour(TerrainBehaviour);
    if (!terrain || Keybord.keyDown["alt"]) return;
    const others = TerrainPlacement.others(this.editorService.scene.objects, terrain).map(
      (t) => TerrainPlacement.footprint(t),
    );
    if (!others.length) return;
    const own = TerrainPlacement.footprint(terrain, { x: 0, z: 0 });
    const threshold = Math.min(
      16,
      0.15 * Math.min(own.x1 - own.x0, own.z1 - own.z0),
    );
    const snapped = TerrainPlacement.snap(
      own,
      { x: position[0], z: position[2] },
      others,
      threshold,
    );
    position[0] = snapped.x;
    position[2] = snapped.z;
  }

  /**
   * @method stitchDroppedTerrain
   * @description Executes terrain stitching logic if the entity was moved and released.
   */
  private stitchDroppedTerrain(): void {
    const terrain = this.selectedEntity?.getBehaviour(TerrainBehaviour);
    if (!terrain) return;
    // Dropped where it was: its ground already meets (stitching again would keep smoothing it).
    if (
      vec3.distance(
        this.dragStartEntityPosition,
        this.selectedEntity.transform.worldPosition,
      ) < 1e-3
    )
      return;
    if (
      TerrainStitcher.stitch(
        terrain,
        TerrainPlacement.others(this.editorService.scene.objects, terrain),
      )
    ) {
      this.editorService.terrainHistoryChanged.emit();
    }
  }

  protected override setCameraMatrices(): void {}

  /**
   * @method updateGizmoTransform
   * @description Calculates the necessary transformation matrix for the gizmo, ensuring it scales correctly
   * based on screen distance to maintain visual size.
   */
  private updateGizmoTransform(): void {
    const t = this.selectedEntity.transform;
    if (this.transformSpace === TransformSpace.World) {
      mat4.fromTranslation(this._gizmoTransform, t.worldPosition);
    } else {
      mat4.fromRotationTranslation(
        this._gizmoTransform,
        t.worldRotationQuat,
        t.worldPosition,
      );
    }
    const k = GizmoScale.onScreen(
      Camera.mainCamera,
      t.worldPosition,
      CanvasViewport.rendererHeight,
    );
    mat4.scale(this._gizmoTransform, this._gizmoTransform, [k, k, k]);
  }

  /**
   * @method setMatrices
   * @description Sets the model and world matrices on the shader for rendering the gizmo or bounding box.
   * @param {Transform} transform The entity's transform object.
   * @param {mat4} [modelMatrix] Optional specific model matrix to use.
   * @param {Shader} [shader] The shader to apply the matrices to.
   */
  setMatrices(
    transform: Transform,
    modelMatrix?: mat4,
    shader: Shader = this.shader!,
  ) {
    if (shader) {
      shader.use();
      const matrix = modelMatrix ? modelMatrix : transform.modelMatrix;

      shader.setMat4(ShaderUniformsEnum.U_MODEL_MATRIX, matrix);
      shader.setMat4("u_worldMatrix", matrix);
    }
  }

  /**
   * @method drawBoundingBox
   * @description Draws the wireframe bounding box around the given bounding box data.
   * @param {BoundingBox} boundingBox The box to draw.
   * @param {number} [spacing=0.1] The spacing offset around the box edges.
   */
  drawBoundingBox(boundingBox: BoundingBox, spacing = 0.1) {
    const { min_x, min_y, min_z, max_x, max_y, max_z } = boundingBox;

    this._bbTopLeftFar.x = min_x - spacing;
    this._bbTopLeftFar.y = max_y + spacing;
    this._bbTopLeftFar.z = min_z - spacing;
    this._bbTopLeftNear.x = min_x - spacing;
    this._bbTopLeftNear.y = max_y + spacing;
    this._bbTopLeftNear.z = max_z + spacing;
    this._bbBottomLeftFar.x = min_x - spacing;
    this._bbBottomLeftFar.y = min_y - spacing;
    this._bbBottomLeftFar.z = min_z - spacing;
    this._bbBottomLeftNear.x = min_x - spacing;
    this._bbBottomLeftNear.y = min_y - spacing;
    this._bbBottomLeftNear.z = max_z + spacing;

    this.tools.line(this, this._bbTopLeftFar.vector, this._bbTopLeftNear.vector);
    this.tools.line(this, this._bbBottomLeftFar.vector, this._bbBottomLeftNear.vector);
    this.tools.line(this, this._bbTopLeftFar.vector, this._bbBottomLeftFar.vector);
    this.tools.line(this, this._bbTopLeftNear.vector, this._bbBottomLeftNear.vector);

    this._bbTopRightFar.x = max_x + spacing;
    this._bbTopRightFar.y = max_y + spacing;
    this._bbTopRightFar.z = min_z - spacing;
    this._bbTopRightNear.x = max_x + spacing;
    this._bbTopRightNear.y = max_y + spacing;
    this._bbTopRightNear.z = max_z + spacing;
    this._bbBottomRightFar.x = max_x + spacing;
    this._bbBottomRightFar.y = min_y - spacing;
    this._bbBottomRightFar.z = min_z - spacing;
    this._bbBottomRightNear.x = max_x;
    this._bbBottomRightNear.y = min_y - spacing;
    this._bbBottomRightNear.z = max_z + spacing;

    this.tools.line(this, this._bbTopRightFar.vector, this._bbTopRightNear.vector);
    this.tools.line(this, this._bbBottomRightFar.vector, this._bbBottomRightNear.vector);
    this.tools.line(this, this._bbTopRightFar.vector, this._bbBottomRightFar.vector);
    this.tools.line(this, this._bbTopRightNear.vector, this._bbBottomRightNear.vector);

    this.tools.line(this, this._bbTopLeftFar.vector, this._bbTopRightFar.vector);
    this.tools.line(this, this._bbTopLeftNear.vector, this._bbTopRightNear.vector);
    this.tools.line(this, this._bbBottomLeftFar.vector, this._bbBottomRightFar.vector);
    this.tools.line(this, this._bbBottomLeftNear.vector, this._bbBottomRightNear.vector);
  }

  /**
   * @method refreshTexture
   * @description Checks if the picking texture dimensions match the current viewport and recreates it if necessary.
   */
  private refreshTexture() {
    if (
      this.pickingTexture.width !== CanvasViewport.rendererWidth ||
      this.pickingTexture.height !== CanvasViewport.rendererHeight
    ) {
      this.pickingTexture.destroy();
      this.pickingTexture = Texture.create(
        this._gl,
        CanvasViewport.rendererWidth,
        CanvasViewport.rendererHeight,
        null,
      );
    }
  }
}

/** How tall the gizmo's arms are on screen, in renderer pixels. */
export const GIZMO_SCREEN_PIXELS = 90;

