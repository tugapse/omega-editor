import { vec3 } from 'gl-matrix';
import { WorldPanel } from '../world-panel';

/** Draws the rectangle of a text or a canvas, with a program already in use. */
export class PanelQuad {
  private buffer: WebGLBuffer | null = null;

  constructor(private readonly gl: WebGL2RenderingContext) {}

  /**
   * @param position Where the program reads its position.
   * @param corners Those of `WorldPanel`.
   */
  draw(position: number, corners: readonly vec3[]): void {
    const gl = this.gl;
    gl.bindVertexArray(null);
    this.buffer ??= gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(WorldPanel.INDICES.flatMap((i) => [...corners[i]])), gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, WorldPanel.INDICES.length);
    gl.disableVertexAttribArray(position);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
  }

  destroy(): void {
    if (this.buffer) this.gl.deleteBuffer(this.buffer);
    this.buffer = null;
  }
}
