import { BakedMesh, VERTEX_BYTES, VERTEX_LAYOUT } from '@editor/props/format/prop-vertices';

/** A baked mesh on the GPU. */
export class PreviewMesh {
  private readonly vao: WebGLVertexArrayObject;
  private readonly vertices: WebGLBuffer;
  private readonly indices: WebGLBuffer;
  private count = 0;
  /** Its height and how far it goes from its middle, in its own units. */
  height = 0;
  radius = 0;

  constructor(private readonly gl: WebGL2RenderingContext) {
    this.vao = gl.createVertexArray()!;
    this.vertices = gl.createBuffer()!;
    this.indices = gl.createBuffer()!;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertices);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indices);
    [VERTEX_LAYOUT.position, VERTEX_LAYOUT.normal, VERTEX_LAYOUT.uv, VERTEX_LAYOUT.extra].forEach((a, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, a.size, gl.FLOAT, false, VERTEX_BYTES, a.offset * 4);
    });
    gl.bindVertexArray(null);
  }

  set({ vertices, indices }: BakedMesh): this {
    const gl = this.gl;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertices);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    this.count = indices.length;
    this.height = this.radius = 0;
    for (let i = 0; i < vertices.length; i += VERTEX_BYTES / 4) {
      this.height = Math.max(this.height, vertices[i + 1]);
      this.radius = Math.max(this.radius, Math.hypot(vertices[i], vertices[i + 2]));
    }
    return this;
  }

  draw(): void {
    if (!this.count) return;
    this.gl.bindVertexArray(this.vao);
    this.gl.drawElements(this.gl.TRIANGLES, this.count, this.gl.UNSIGNED_INT, 0);
  }

  destroy(): void {
    this.gl.deleteBuffer(this.vertices);
    this.gl.deleteBuffer(this.indices);
    this.gl.deleteVertexArray(this.vao);
  }
}
