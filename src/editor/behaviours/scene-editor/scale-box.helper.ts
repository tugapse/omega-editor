import { Shader, ShaderUniformsEnum } from 'omega-game-engine';

/**
 * @class ScaleBoxHelper
 * @description Provides helper functionality for rendering a standardized bounding box (scale box)
 * using WebGL2. This class initializes the necessary geometry buffers for a centered cube
 * and provides a method to draw it using a provided shader.
 */
export class ScaleBoxHelper {
  private gl: WebGL2RenderingContext;
  private positionBuffer: WebGLBuffer | null = null;
  private indexBuffer: WebGLBuffer | null = null;

  /**
   * @param {WebGL2RenderingContext} gl The WebGL2 rendering context to use for buffer operations.
   */
  constructor(gl: WebGL2RenderingContext) {
    this.gl = gl;
    this.init();
  }

  /**
   * @private
   * @description Initializes the geometry buffers (vertex and index buffers) for the scale box cube.
   */
  private init() {
    // Perfectly centered cube
    const vertices = new Float32Array([
      -0.5,
      -0.5,
      0.5,
      0.5,
      -0.5,
      0.5,
      0.5,
      0.5,
      0.5,
      -0.5,
      0.5,
      0.5, // Front
      -0.5,
      -0.5,
      -0.5,
      -0.5,
      0.5,
      -0.5,
      0.5,
      0.5,
      -0.5,
      0.5,
      -0.5,
      -0.5, // Back
    ]);

    const indices = new Uint16Array([
      0,
      1,
      2,
      0,
      2,
      3, // Front
      4,
      5,
      6,
      4,
      6,
      7, // Back
      3,
      2,
      6,
      3,
      6,
      5, // Top
      0,
      4,
      7,
      0,
      7,
      1, // Bottom
      1,
      7,
      6,
      1,
      6,
      2, // Right
      0,
      3,
      5,
      0,
      5,
      4, // Left
    ]);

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
   * @public
   * @description Draws the scale box geometry using the provided shader program.
   * @param {Shader} shader The shader object containing the necessary program and uniform information.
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
    this.gl.drawElements(this.gl.TRIANGLES, 36, this.gl.UNSIGNED_SHORT, 0);

    this.gl.disableVertexAttribArray(posLoc);
  }
}