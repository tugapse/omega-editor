import { mat4, vec3 } from 'gl-matrix';
import { Shader, ShaderUniformsEnum } from 'omega-game-engine';

/**
 * @class PlanarQuadHelper
 * @description Helper class responsible for managing and drawing a specific L-shaped quad bracket geometry using WebGL2.
 * This geometry is typically used for visual aids or markers within the scene editor.
 */
export class PlanarQuadHelper {
  private gl: WebGL2RenderingContext;
  private positionBuffer: WebGLBuffer | null = null;
  private indexBuffer: WebGLBuffer | null = null;

  /**
   * Creates an instance of PlanarQuadHelper.
   * @param gl The WebGL2RenderingContext to use for buffer operations.
   */
  constructor(gl: WebGL2RenderingContext) {
    this.gl = gl;
    this.init();
  }

  /**
   * Initializes the geometry buffers (position and index) for the L-shaped quad bracket.
   * This method populates the GPU buffers with the vertex and index data.
   * @private
   */
  private init() {
    // Draws a solid L-shaped quad bracket
    const vertices = new Float32Array([
      0.0,
      0.0,
      0.0,
      1.0,
      0.0,
      0.0,
      1.0,
      0.2,
      0.0,
      0.0,
      0.2,
      0.0, // Base Bar
      0.0,
      0.0,
      0.0,
      0.2,
      0.0,
      0.0,
      0.2,
      1.0,
      0.0,
      0.0,
      1.0,
      0.0, // Side Bar
    ]);

    const indices = new Uint16Array([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);

    this.positionBuffer = this.gl.createBuffer();
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.positionBuffer);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, vertices, this.gl.STATIC_DRAW);

    this.indexBuffer = this.gl.createBuffer();
    this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);
    this.gl.bufferData(
      this.gl.ELEMENT_ARRAY_BUFFER,
      indices,
      this.gl.STATIC_DRAW,
    );
  }

  /**
   * Draws the L-shaped quad bracket using the provided shader program.
   * Binds the necessary vertex and element buffers and issues the draw call.
   * @param shader The Shader object containing the program and uniform information.
   */
  public draw(shader: Shader) {
    if (!shader._shaderProgram) return;
    const posLoc = this.gl.getAttribLocation(
      shader._shaderProgram,
      ShaderUniformsEnum.A_POSITION,
    );
    if (posLoc === -1) return;

    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.positionBuffer);
    this.gl.vertexAttribPointer(posLoc, 3, this.gl.FLOAT, false, 0, 0);
    this.gl.enableVertexAttribArray(posLoc);

    this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);
    this.gl.drawElements(this.gl.TRIANGLES, 12, this.gl.UNSIGNED_SHORT, 0);

    this.gl.disableVertexAttribArray(posLoc);
  }
}