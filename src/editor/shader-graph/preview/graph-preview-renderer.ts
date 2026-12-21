/**
 * Draws a compiled graph on a shape, on its own canvas (WebGL2), apart from
 * the scene's engine: the graph's GLSL as the game runs it, with a simple
 * sun and sky (graph-preview-source.ts).
 */
import { mat4 } from 'gl-matrix';
import { BuiltinTextureUrls, CompiledShaderGraph, GRAPH_TEXTURE_UNITS, graphTextureUnits } from 'omega-game-engine';
import { previewFragment, previewVertex } from './graph-preview-source';
import { PREVIEW_STRIDE, PreviewShape, previewMesh } from './preview-meshes';

/** The camera around the shape. */
export interface PreviewView {
  yaw: number;
  pitch: number;
  distance: number;
}

/** Loads an `asset://` image for a texture property. */
export type PreviewImageLoader = (uri: string) => Promise<Blob>;

export class GraphPreviewRenderer {
  private readonly gl: WebGL2RenderingContext;
  private readonly vao: WebGLVertexArrayObject;
  private readonly vbo: WebGLBuffer;
  private readonly ibo: WebGLBuffer;
  private indexCount = 0;
  private program: WebGLProgram | null = null;
  private graph: CompiledShaderGraph | null = null;
  private units = new Map<string, number>();
  private readonly textures = new Map<string, WebGLTexture | 'loading' | 'failed'>();
  private readonly white: WebGLTexture;
  private readonly started = performance.now();
  /** Textures still loading. */
  private readonly pending = new Set<Promise<unknown>>();

  /**
   * @param canvas The canvas to draw on.
   * @param loadImage Reads project images.
   * @param redraw Asked for when a texture finishes loading.
   * @param fixedSize Draw at this many pixels square instead of the canvas's size on the page (a canvas not on the page).
   * @throws Error when the browser has no WebGL2.
   */
  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly loadImage: PreviewImageLoader,
    private readonly redraw: () => void,
    private readonly fixedSize: number | null = null,
  ) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: false });
    if (!gl) throw new Error('WebGL2 is not available.');
    this.gl = gl;
    this.vao = gl.createVertexArray()!;
    this.vbo = gl.createBuffer()!;
    this.ibo = gl.createBuffer()!;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);
    const sizes = [3, 3, 2, 3, 3];
    let offset = 0;
    sizes.forEach((size, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, size, gl.FLOAT, false, PREVIEW_STRIDE * 4, offset * 4);
      offset += size;
    });
    gl.bindVertexArray(null);
    this.white = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.white);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
    this.setShape('sphere');
  }

  setShape(shape: PreviewShape): void {
    const gl = this.gl, mesh = previewMesh(shape);
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    this.indexCount = mesh.indices.length;
  }

  /**
   * Compiles a graph for the preview.
   * @returns The GL compiler's message when it failed, otherwise null.
   */
  setGraph(graph: CompiledShaderGraph): string | null {
    const gl = this.gl;
    let program: WebGLProgram;
    try {
      program = GraphPreviewRenderer.link(gl, previewVertex(graph), previewFragment(graph));
    } catch (error) {
      return (error as Error).message;
    }
    if (this.program) gl.deleteProgram(this.program);
    this.program = program;
    this.graph = graph;
    this.units = graphTextureUnits(graph.properties.slice(0, GRAPH_TEXTURE_UNITS.length));
    return null;
  }

  /** Whether anything moves with time, so the preview keeps drawing. */
  get animated(): boolean {
    return !!this.graph && /\bi\.time\b/.test(this.graph.body);
  }

  draw(view: PreviewView): void {
    const gl = this.gl;
    const dpr = window.devicePixelRatio || 1;
    const w = this.fixedSize ?? Math.max(1, Math.round(this.canvas.clientWidth * dpr));
    const h = this.fixedSize ?? Math.max(1, Math.round(this.canvas.clientHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (!this.program || !this.graph) return;
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.CULL_FACE);

    const eye: [number, number, number] = [
      Math.cos(view.pitch) * Math.sin(view.yaw) * view.distance,
      Math.sin(view.pitch) * view.distance,
      Math.cos(view.pitch) * Math.cos(view.yaw) * view.distance,
    ];
    const proj = mat4.perspective(mat4.create(), (35 * Math.PI) / 180, w / h, 0.05, 50);
    const viewProj = mat4.multiply(mat4.create(), proj, mat4.lookAt(mat4.create(), eye, [0, 0, 0], [0, 1, 0]));

    gl.useProgram(this.program);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.program, 'u_viewProj'), false, viewProj);
    gl.uniform3fv(gl.getUniformLocation(this.program, 'u_cameraPosition'), eye);
    gl.uniform1f(gl.getUniformLocation(this.program, 'u_aspect'), w / h);
    gl.uniform2f(gl.getUniformLocation(this.program, 'u_previewSize'), w, h);
    gl.uniform1f(gl.getUniformLocation(this.program, 'u_time'), ((performance.now() - this.started) / 1000) % 3600);
    this.sendProperties();
    gl.bindVertexArray(this.vao);
    gl.drawElements(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_SHORT, 0);
    gl.bindVertexArray(null);
  }

  /** The properties' defaults: the preview shows the graph as a new material has it. */
  private sendProperties(): void {
    const gl = this.gl, program = this.program!;
    for (const p of this.graph!.properties) {
      const at = gl.getUniformLocation(program, p.uniform);
      if (!at) continue;
      if (p.type === 'texture') {
        const unit = this.units.get(p.uniform) ?? 0;
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, this.texture(p.default as string));
        gl.uniform1i(at, unit);
        continue;
      }
      this.sendNumbers(at, p.type, p.default as number[]);
    }
    // The game sets globals while it runs: the preview shows their defaults.
    for (const g of this.graph!.globals ?? []) {
      const at = gl.getUniformLocation(program, g.uniform);
      if (at) this.sendNumbers(at, g.type, g.default);
    }
    gl.activeTexture(gl.TEXTURE0);
  }

  private sendNumbers(at: WebGLUniformLocation, type: string, n: number[]): void {
    const gl = this.gl;
    if (type === 'float') gl.uniform1f(at, n[0] ?? 0);
    else if (type === 'vec2') gl.uniform2fv(at, n);
    else if (type === 'vec3') gl.uniform3fv(at, n);
    else gl.uniform4fv(at, n);
  }

  /** A texture by URI, white while it loads. */
  private texture(uri: string): WebGLTexture {
    const known = this.textures.get(uri);
    if (known && known !== 'loading' && known !== 'failed') return known;
    if (!known) {
      this.textures.set(uri, 'loading');
      const loading = this.load(uri).then(
        (texture) => { this.textures.set(uri, texture); this.redraw(); },
        () => this.textures.set(uri, 'failed'),
      );
      this.pending.add(loading);
      void loading.finally(() => this.pending.delete(loading));
    }
    return this.white;
  }

  private async load(uri: string): Promise<WebGLTexture> {
    const builtin = BuiltinTextureUrls.of(uri);
    const blob = builtin ? await (await fetch(builtin)).blob() : await this.loadImage(uri);
    const image = await createImageBitmap(blob);
    const gl = this.gl, texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    return texture;
  }

  /** Resolves when the textures asked for so far have loaded (or failed). */
  async texturesLoaded(): Promise<void> {
    while (this.pending.size) await Promise.all([...this.pending]);
  }

  destroy(): void {
    const gl = this.gl;
    if (this.program) gl.deleteProgram(this.program);
    gl.deleteBuffer(this.vbo);
    gl.deleteBuffer(this.ibo);
    gl.deleteVertexArray(this.vao);
    gl.deleteTexture(this.white);
    for (const t of this.textures.values()) if (typeof t === 'object') gl.deleteTexture(t);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  private static link(gl: WebGL2RenderingContext, vs: string, fs: string): WebGLProgram {
    const compile = (type: number, source: string): WebGLShader => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(s) ?? 'Shader compile failed.';
        gl.deleteShader(s);
        throw new Error(log);
      }
      return s;
    };
    const v = compile(gl.VERTEX_SHADER, vs), f = compile(gl.FRAGMENT_SHADER, fs);
    const p = gl.createProgram()!;
    gl.attachShader(p, v);
    gl.attachShader(p, f);
    gl.linkProgram(p);
    gl.deleteShader(v);
    gl.deleteShader(f);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'Program link failed.');
    return p;
  }
}
