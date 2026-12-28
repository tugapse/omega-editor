/**
 * Draws a compiled graph on a shape, on its own canvas (WebGL2), apart from
 * the scene's engine: the graph's GLSL as the game runs it, with a simple
 * sun and sky (graph-preview-source.ts).
 */
import { mat4 } from 'gl-matrix';
import { BuiltinTextureUrls, CompiledShaderGraph, CubemapVersions, FallbackTextures, FileCubemap, GRAPH_TEXTURE_UNITS, graphTextureUnits } from 'omega-game-engine';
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

/** A graph compiled for drawing: one renderer keeps several (a graph window's Preview nodes). */
interface PreviewSlot {
  program: WebGLProgram;
  graph: CompiledShaderGraph;
  units: Map<string, number>;
}

/** A shape's buffers. */
interface ShapeBuffers {
  vao: WebGLVertexArrayObject;
  vbo: WebGLBuffer;
  ibo: WebGLBuffer;
  count: number;
}

export class GraphPreviewRenderer {
  private readonly gl: WebGL2RenderingContext;
  private readonly shapes = new Map<PreviewShape, ShapeBuffers>();
  private shape: ShapeBuffers;
  private readonly slots = new Map<string, PreviewSlot>();
  private slot: PreviewSlot | null = null;
  private readonly textures = new Map<string, WebGLTexture | 'loading' | 'failed'>();
  private readonly cubemaps = new Map<string, { cube: FileCubemap; version: number }>();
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
    this.white = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.white);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
    this.shape = this.buffers('sphere');
  }

  setShape(shape: PreviewShape): void {
    this.shape = this.buffers(shape);
  }

  /** A shape's buffers, made the first time it is drawn. */
  private buffers(shape: PreviewShape): ShapeBuffers {
    const known = this.shapes.get(shape);
    if (known) return known;
    const gl = this.gl, mesh = previewMesh(shape);
    const made: ShapeBuffers = { vao: gl.createVertexArray()!, vbo: gl.createBuffer()!, ibo: gl.createBuffer()!, count: mesh.indices.length };
    gl.bindVertexArray(made.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, made.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, made.ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
    let offset = 0;
    [3, 3, 2, 3, 3].forEach((size, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, size, gl.FLOAT, false, PREVIEW_STRIDE * 4, offset * 4);
      offset += size;
    });
    gl.bindVertexArray(null);
    this.shapes.set(shape, made);
    return made;
  }

  /**
   * Compiles a graph for the preview, and draws it from now on.
   * @param key Which of the graphs it keeps this one replaces ('' for a renderer with one).
   * @returns The GL compiler's message when it failed, otherwise null.
   */
  setGraph(graph: CompiledShaderGraph, key = ''): string | null {
    const gl = this.gl;
    let program: WebGLProgram;
    try {
      program = GraphPreviewRenderer.link(gl, previewVertex(graph), previewFragment(graph));
    } catch (error) {
      return (error as Error).message;
    }
    this.forget(key);
    const slot: PreviewSlot = { program, graph, units: graphTextureUnits(graph.properties.slice(0, GRAPH_TEXTURE_UNITS.length)) };
    this.slots.set(key, slot);
    this.slot = slot;
    return null;
  }

  /** Draws one of the graphs it keeps from now on; false when it has none by that key. */
  select(key: string): boolean {
    this.slot = this.slots.get(key) ?? null;
    return !!this.slot;
  }

  /** Lets go of one of the graphs it keeps. */
  forget(key: string): void {
    const slot = this.slots.get(key);
    if (!slot) return;
    this.gl.deleteProgram(slot.program);
    this.slots.delete(key);
    if (this.slot === slot) this.slot = null;
  }

  /** Whether anything moves with time, so the preview keeps drawing. */
  get animated(): boolean {
    return !!this.slot && GraphPreviewRenderer.moves(this.slot.graph);
  }

  /** Whether a compiled graph moves with time. */
  static moves(graph: CompiledShaderGraph): boolean {
    return /\bi\.time\b/.test(graph.body + (graph.vertex?.body ?? ''));
  }

  /** The canvas it draws on. */
  get surface(): HTMLCanvasElement {
    return this.canvas;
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
    if (!this.slot) return;
    const { program } = this.slot;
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
    const look = mat4.lookAt(mat4.create(), eye, [0, 0, 0], [0, 1, 0]);
    const viewProj = mat4.multiply(mat4.create(), proj, look);

    gl.useProgram(program);
    gl.uniformMatrix4fv(gl.getUniformLocation(program, 'u_viewProj'), false, viewProj);
    gl.uniformMatrix4fv(gl.getUniformLocation(program, 'u_viewMatrix'), false, look);
    gl.uniform3fv(gl.getUniformLocation(program, 'u_cameraPosition'), eye);
    gl.uniform1f(gl.getUniformLocation(program, 'u_aspect'), w / h);
    gl.uniform2f(gl.getUniformLocation(program, 'u_previewSize'), w, h);
    gl.uniform1f(gl.getUniformLocation(program, 'u_time'), ((performance.now() - this.started) / 1000) % 3600);
    this.sendProperties();
    gl.bindVertexArray(this.shape.vao);
    gl.drawElements(gl.TRIANGLES, this.shape.count, gl.UNSIGNED_SHORT, 0);
    gl.bindVertexArray(null);
  }

  /** The properties' defaults: the preview shows the graph as a new material has it. */
  private sendProperties(): void {
    const gl = this.gl, { program, graph, units } = this.slot!;
    for (const p of graph.properties) {
      const at = gl.getUniformLocation(program, p.uniform);
      if (!at) continue;
      if (p.type === 'texture') {
        const unit = units.get(p.uniform) ?? 0;
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, this.texture(p.default as string));
        gl.uniform1i(at, unit);
        continue;
      }
      if (p.type === 'cubemap') {
        const unit = units.get(p.uniform) ?? 0;
        const cube = this.cubemap(p.default as string);
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_CUBE_MAP, cube ?? FallbackTextures.cube(gl));
        gl.uniform1i(at, unit);
        continue;
      }
      this.sendNumbers(at, p.type, p.default as number[]);
    }
    // The game sets globals while it runs: the preview shows their defaults.
    for (const g of graph.globals ?? []) {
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

  /** A cubemap file's texture; null while it loads. */
  private cubemap(uri: string): WebGLTexture | null {
    if (!uri) return null;
    const version = CubemapVersions.of(uri), known = this.cubemaps.get(uri);
    // The texture before stays while a changed file is read again.
    if (known?.version === version) return known.cube.glTexture;
    const cube = known?.cube ?? new FileCubemap(this.gl, uri, {
      loadText: async (file) => (await this.loadImage(file)).text(),
      loadImage: async (image) => createImageBitmap(await this.imageBlob(image)),
    });
    this.cubemaps.set(uri, { cube, version });
    const loading = cube.load().then(() => this.redraw(), (error) => console.error(`[GraphPreviewRenderer] Could not load ${uri}`, error));
    this.pending.add(loading);
    void loading.finally(() => this.pending.delete(loading));
    return cube.glTexture;
  }

  /** An image's bytes: a built-in one's, or the project's. */
  private async imageBlob(uri: string): Promise<Blob> {
    const builtin = BuiltinTextureUrls.of(uri);
    return builtin ? (await fetch(builtin)).blob() : this.loadImage(uri);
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
    const image = await createImageBitmap(await this.imageBlob(uri));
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
    for (const key of [...this.slots.keys()]) this.forget(key);
    for (const { cube } of this.cubemaps.values()) cube.destroy();
    for (const b of this.shapes.values()) {
      gl.deleteBuffer(b.vbo);
      gl.deleteBuffer(b.ibo);
      gl.deleteVertexArray(b.vao);
    }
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
