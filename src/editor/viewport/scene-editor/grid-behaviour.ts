import { vec3 } from 'gl-matrix';
import {
  Color,
  ColorMaterial,
  DepthFunction,
  DrawTools,
  Mesh,
  MeshData,
  RendererBehaviour,
  RenderLayer,
  SceneEntityBehaviour,
  Shader,
  Vector3,
} from 'omega-game-engine';

/**
 * @class EditorGridBehaviour
 * @description Implements a visual grid overlay for the scene editor, allowing users to visualize
 * a grid pattern on the ground plane (XZ or XY). It renders lines using a custom shader.
 */
export class EditorGridBehaviour extends RendererBehaviour {
  /**
   * @property {Color} gridColor - The color used for drawing the grid lines.
   */
  public gridColor: Color = new Color(0.31, 0.31, 0.48);
  /**
   * @property {number} gridLineWidt - The width of the grid lines.
   */
  public gridLineWidt = 1.0;
  /**
   * @property {'xz' | 'xy'} plane - Defines the plane the grid is drawn upon ('xz' for ground, 'xy' for top-down view).
   */
  public plane: 'xz' | 'xy' = 'xz';
  private readonly tools: DrawTools;

  /**
   * @constructor
   * @param {WebGL2RenderingContext} gl - The WebGL2 rendering context.
   */
  constructor(gl: WebGL2RenderingContext) {
    super(gl);
    this.tools = new DrawTools(gl);
    const material = new ColorMaterial();
    this.shader = new Shader(this._gl, material);
    this.shader.initialize();
    this.depthMode = DepthFunction.Less;
    this.renderLayer = RenderLayer.POST_SCENE;
    this.createMesh();
    this._gl.lineWidth(10.0);
    this.active = false;
  }

  /**
   * @method createMesh
   * @description Initializes the Mesh object and its associated MeshData structure.
   */
  protected createMesh() {
    this.mesh = new Mesh();
    this.mesh.meshData = new MeshData([]);
  }

  /**
   * @method createGridVertices
   * @description Placeholder method to generate grid vertices. Currently returns an empty array.
   * @returns {vec3[]} An array of 3D vectors representing grid vertices.
   */
  protected createGridVertices() {
    const vertices: vec3[] = [];
    return vertices;
  }

  /**
   * @method draw
   * @description Renders the grid lines if the behaviour is active and the shader is initialized.
   */
  override draw(): void {
    if (!this.shader?.shaderProgram || !this.active) return;
    if (!this._initialized) {
      this.initialize();
    }
    const count = 10;
    this.shader.use();
    this.shader.material.color.set(...this.gridColor.toVec4());
    this.drawHorizontalLines(count);
    this.drawVerticalLines(count);
    this.shader.release();
  }

  /**
   * @method drawVerticalLines
   * @description Draws vertical lines across the grid plane.
   * @param {number} [count=10] - The number of grid segments to draw in each direction.
   */
  protected drawVerticalLines(count: number = 10) {
    let fromV = new Vector3();
    let toV = new Vector3();

    for (let x = -count; x <= count; x++) {
      this.setPoint(fromV, x, -count);
      this.setPoint(toV, x, count);
      this.tools.line(this, fromV.vector, toV.vector);
    }
  }

  /**
   * @method drawHorizontalLines
   * @description Draws horizontal lines across the grid plane.
   * @param {number} [count=10] - The number of grid segments to draw in each direction.
   */
  protected drawHorizontalLines(count: number = 10) {
    let fromH = new Vector3();
    let toH = new Vector3();
    for (let z = -count; z <= count; z++) {
      this.setPoint(fromH, -count, z);
      this.setPoint(toH, count, z);
      this.tools.line(this, fromH.vector, toH.vector);
    }
  }

  /**
   * @private
   * @method setPoint
   * @description Converts two in-plane coordinates (u, v) into a 3D Vector3 based on the configured plane.
   * @param {Vector3} out - The Vector3 object to store the resulting point.
   * @param {number} u - The first in-plane coordinate.
   * @param {number} v - The second in-plane coordinate.
   */
  private setPoint(out: Vector3, u: number, v: number) {
    if (this.plane === 'xy') out.set(u, v, 0);
    else out.set(u, 0, v);
  }
}