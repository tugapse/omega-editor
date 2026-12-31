/** Draws triangles made on the spot, with a program already in use. */
export class TriangleSoup {
  private buffer: WebGLBuffer | null = null;

  constructor(private readonly gl: WebGL2RenderingContext) {}

  /**
   * @param position Where the program reads its position.
   * @param corners Three numbers for each corner.
   */
  draw(position: number, corners: Float32Array): void {
    const gl = this.gl;
    gl.bindVertexArray(null);
    this.buffer ??= gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, corners, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, corners.length / 3);
    gl.disableVertexAttribArray(position);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
  }

  destroy(): void {
    if (this.buffer) this.gl.deleteBuffer(this.buffer);
    this.buffer = null;
  }
}
