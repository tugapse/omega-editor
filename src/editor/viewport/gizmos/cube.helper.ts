import { mat4, vec3 } from 'gl-matrix';
import {
  Mesh,
  Shader,
  MeshData,
  Color,
  ColorMaterial,
} from 'omega-game-engine';

/**
 * @class CubeHelper
 * @description A utility class responsible for creating and managing a standard cube mesh
 * used within the scene editor. It handles the geometry definition and provides methods
 * for drawing the cube using specified shaders and colors.
 */
export class CubeHelper {
  public mesh!: Mesh;

  /**
   * @constructor
   * @param _gl The WebGL2RenderingContext used for rendering operations.
   * @param shader The primary shader used for drawing the cube.
   * @param pickingShader The shader used specifically for picking operations on the cube.
   */
  constructor(
    private _gl: WebGL2RenderingContext,
    private shader: Shader,
    private pickingShader: Shader,
  ) {
    this.createMesh();
    this.initialize();
  }

  /**
   * @private
   * @description Initializes the necessary buffers for both the main shader and the picking shader
   * using the mesh data.
   */
  private initialize() {
    this.shader.initBuffers(this._gl, this.mesh.meshData);
    this.pickingShader.initBuffers(this._gl, this.mesh.meshData);
  }

  /**
   * @private
   * @description Binds the buffers associated with a given shader.
   * @param shader The shader whose buffers need to be bound.
   */
  private bind(shader: Shader) {
    shader.bindBuffers();
  }

  /**
   * @private
   * @description Creates the geometric data for the cube mesh.
   * @param size The side length of the cube. Defaults to 0.2.
   */
  private createMesh(size = 0.2): void {
    const halfSize = size / 2;
    const vertices: vec3[] = [
      // Front face
      vec3.fromValues(-halfSize, -halfSize, halfSize),
      vec3.fromValues(halfSize, -halfSize, halfSize),
      vec3.fromValues(halfSize, halfSize, halfSize),
      vec3.fromValues(-halfSize, halfSize, halfSize),
      // Back face
      vec3.fromValues(-halfSize, -halfSize, -halfSize),
      vec3.fromValues(-halfSize, halfSize, -halfSize),
      vec3.fromValues(halfSize, halfSize, -halfSize),
      vec3.fromValues(halfSize, -halfSize, -halfSize),
    ];

    const indices: number[] = [
      0,
      1,
      2,
      0,
      2,
      3, // front
      4,
      5,
      6,
      4,
      6,
      7, // back
      3,
      2,
      6,
      3,
      6,
      5, // top
      0,
      4,
      7,
      0,
      7,
      1, // bottom
      1,
      7,
      6,
      1,
      6,
      2, // right
      0,
      3,
      5,
      0,
      5,
      4, // left
    ];

    this.mesh = new Mesh();
    this.mesh.meshData = new MeshData(vertices, [], [], indices);
  }

  /**
   * @public
   * @description Draws the cube mesh using the provided transformation matrix, color, and shader.
   * @param transformMatrix The 4x4 matrix defining the object's transformation.
   * @param color The Color object to apply to the cube.
   * @param shader The Shader instance to use for rendering.
   */
  public draw(transformMatrix: mat4, color: Color, shader: Shader) {
    if (!shader?._shaderProgram) return;

    shader.use();
    this.bind(shader);
    // Set color
    (shader.material as ColorMaterial).color.set(...color.toVec4());

    this._gl.drawElements(
      this._gl.TRIANGLES,
      this.mesh.meshData.indices.length,
      this._gl.UNSIGNED_SHORT,
      0,
    );
  }
}