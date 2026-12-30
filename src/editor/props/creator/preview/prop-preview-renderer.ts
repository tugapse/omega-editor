/**
 * Draws one baked prop mesh on its own canvas (WebGL2), straight from the
 * baked vertex format: what the preview shows is what the .prop.bin holds.
 * Separate from the engine on purpose, so the Prop Creator does not need a
 * second engine. Sun light, sky ambient, the baked AO and tint, a ground disc.
 */
import { mat4 } from 'gl-matrix';
import { BakedMesh, VERTEX_BYTES, VERTEX_LAYOUT } from '@editor/props/format/prop-vertices';

const VS = `#version 300 es
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUv;
layout(location = 3) in vec4 aExtra;
uniform mat4 uViewProj;
out vec3 vNormal;
out vec2 vUv;
out vec4 vExtra;
out vec3 vPos;
void main() {
  vNormal = aNormal;
  vUv = aUv;
  vExtra = aExtra;
  vPos = aPos;
  gl_Position = uViewProj * vec4(aPos, 1.0);
}`;

const FS = `#version 300 es
precision highp float;
in vec3 vNormal;
in vec2 vUv;
in vec4 vExtra;
in vec3 vPos;
uniform sampler2D uAlbedo;
uniform sampler2D uNormalMap;
uniform int uHasNormal;
uniform int uMode; // 0 lit, 1 ground, 2 uv/wire debug
uniform float uCutoff; // texels with less alpha are not drawn (leaf cards); 0: opaque
out vec4 outColor;
// The engine's propNormal (light.frag): the frame comes from screen derivatives, green is towards smaller v.
vec3 mapped(vec3 n) {
  vec3 m = texture(uNormalMap, vUv).rgb * 2.0 - 1.0;
  vec3 dp1 = dFdx(vPos), dp2 = dFdy(vPos);
  vec2 duv1 = dFdx(vUv), duv2 = dFdy(vUv);
  vec3 p2 = cross(dp2, n), p1 = cross(n, dp1);
  vec3 t = p2 * duv1.x + p1 * duv2.x;
  vec3 b = p2 * duv1.y + p1 * duv2.y;
  float l = max(dot(t, t), dot(b, b));
  if (l <= 0.0) return n;
  float k = inversesqrt(l) * (dot(dp1, p2) < 0.0 ? -1.0 : 1.0);
  return normalize(t * (k * m.x) - b * (k * m.y) + n * m.z);
}
void main() {
  if (uMode == 1) {
    float r = length(vPos.xz);
    float ring = smoothstep(0.02, 0.0, abs(fract(r * 2.0) - 0.5) - 0.47);
    float fade = 1.0 - smoothstep(1.2, 2.5, r);
    outColor = vec4(vec3(0.22 + ring * 0.12), fade * 0.9);
    return;
  }
  vec3 n = normalize(vNormal);
  if (uHasNormal == 1) n = mapped(n);
  vec3 sun = normalize(vec3(0.5, 0.8, 0.35));
  vec4 texel = texture(uAlbedo, vUv);
  if (texel.a < uCutoff) discard;
  // As in a scene: light adds up in linear colour, and goes on round leaves (leafLight in light.frag).
  vec3 albedo = pow(texel.rgb, vec3(2.2)) * vExtra.x * 2.0;
  float wrap = uCutoff > 0.0 ? 0.5 : 0.0;
  float diffuse = max((dot(n, sun) + wrap) / (1.0 + wrap), 0.0);
  vec3 sky = mix(vec3(0.24, 0.23, 0.22), vec3(0.34, 0.42, 0.55), n.y * 0.5 + 0.5);
  vec3 color = albedo * (diffuse * vec3(1.0, 0.96, 0.88) + sky) * vExtra.w;
  if (uMode == 2) color = vec3(vExtra.w);
  outColor = vec4(uMode == 2 ? color : pow(color * 0.75, vec3(1.0 / 2.2)), 1.0);
}`;

/** The camera around the prop. */
export interface OrbitView {
  yaw: number;
  pitch: number;
  distance: number;
}

export class PropPreviewRenderer {
  private readonly gl: WebGL2RenderingContext;
  private readonly program: WebGLProgram;
  private readonly vao: WebGLVertexArrayObject;
  private readonly vbo: WebGLBuffer;
  private readonly ibo: WebGLBuffer;
  private readonly groundVao: WebGLVertexArrayObject;
  private readonly groundVbo: WebGLBuffer;
  private readonly texture: WebGLTexture;
  private readonly normalTexture: WebGLTexture;
  private hasNormal = false;
  private readonly uViewProj: WebGLUniformLocation | null;
  private readonly uMode: WebGLUniformLocation | null;
  private readonly uCutoff: WebGLUniformLocation | null;
  private readonly uNormalMap: WebGLUniformLocation | null;
  private readonly uHasNormal: WebGLUniformLocation | null;
  private indexCount = 0;
  private height = 1;
  private doubleSided = false;
  /** Shows the baked AO alone instead of the lit texture. */
  aoOnly = false;
  /** Draws the ground under it. */
  ground = true;
  /** Alpha below which texels are cut out, as the bake's header says. */
  alphaCutoff = 0;

  /**
   * @param canvas The canvas to draw on.
   * @throws Error when the browser has no WebGL2.
   */
  constructor(private readonly canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: false });
    if (!gl) throw new Error('WebGL2 is not available.');
    this.gl = gl;
    this.program = PropPreviewRenderer.linkProgram(gl, VS, FS);
    this.uViewProj = gl.getUniformLocation(this.program, 'uViewProj');
    this.uMode = gl.getUniformLocation(this.program, 'uMode');
    this.uCutoff = gl.getUniformLocation(this.program, 'uCutoff');
    this.uNormalMap = gl.getUniformLocation(this.program, 'uNormalMap');
    this.uHasNormal = gl.getUniformLocation(this.program, 'uHasNormal');

    this.vao = gl.createVertexArray()!;
    this.vbo = gl.createBuffer()!;
    this.ibo = gl.createBuffer()!;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);
    const attributes = [VERTEX_LAYOUT.position, VERTEX_LAYOUT.normal, VERTEX_LAYOUT.uv, VERTEX_LAYOUT.extra];
    attributes.forEach((a, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, a.size, gl.FLOAT, false, VERTEX_BYTES, a.offset * 4);
    });

    // The ground: a quad at y = 0, drawn with the same layout (only the position matters).
    this.groundVao = gl.createVertexArray()!;
    this.groundVbo = gl.createBuffer()!;
    gl.bindVertexArray(this.groundVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.groundVbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-3, 0, -3, 3, 0, -3, -3, 0, 3, 3, 0, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0);
    gl.bindVertexArray(null);

    this.normalTexture = gl.createTexture()!;
    this.texture = gl.createTexture()!;
    this.setTexture(new ImageData(new Uint8ClampedArray([200, 200, 200, 255]), 1, 1));
  }

  /**
   * Shows a mesh.
   * @param mesh The baked mesh.
   * @param doubleSided Draw the back of its triangles too (blades, leaves).
   */
  setMesh(mesh: BakedMesh, doubleSided = false): void {
    this.doubleSided = doubleSided;
    const gl = this.gl;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    this.indexCount = mesh.indices.length;
    let h = 0;
    for (let o = 1; o < mesh.vertices.length; o += VERTEX_BYTES / 4) h = Math.max(h, mesh.vertices[o]);
    this.height = Math.max(h, 0.1);
  }

  /**
   * Uses an image as the albedo.
   * @param image Its pixels.
   * @param repeatsUp Repeat it past its top and bottom.
   */
  setTexture(image: ImageData, repeatsUp = false): void {
    this.upload(this.texture, image, repeatsUp);
  }

  /**
   * Lights the prop with a normal map.
   * @param image Its pixels, or null for none.
   * @param repeatsUp Repeat it past its top and bottom.
   */
  setNormal(image: ImageData | null, repeatsUp = false): void {
    this.hasNormal = !!image;
    if (image) this.upload(this.normalTexture, image, repeatsUp);
  }

  private upload(texture: WebGLTexture, image: ImageData, repeatsUp: boolean): void {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repeatsUp ? gl.REPEAT : gl.CLAMP_TO_EDGE);
  }

  /**
   * Draws a frame.
   * @param view The orbit camera; its distance is in prop heights.
   */
  draw(view: OrbitView): void {
    const gl = this.gl;
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(1, Math.round(this.canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(this.canvas.clientHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);

    const size = Math.max(this.height, 1);
    const target: [number, number, number] = [0, this.height * 0.45, 0];
    const d = view.distance * size;
    const eye: [number, number, number] = [
      target[0] + Math.cos(view.pitch) * Math.sin(view.yaw) * d,
      target[1] + Math.sin(view.pitch) * d,
      target[2] + Math.cos(view.pitch) * Math.cos(view.yaw) * d,
    ];
    const proj = mat4.perspective(mat4.create(), (40 * Math.PI) / 180, w / h, 0.01 * size, 100 * size);
    const viewM = mat4.lookAt(mat4.create(), eye, target, [0, 1, 0]);
    const viewProj = mat4.multiply(mat4.create(), proj, viewM);

    gl.useProgram(this.program);
    gl.uniformMatrix4fv(this.uViewProj, false, viewProj);
    gl.uniform1i(this.uNormalMap, 1);
    gl.uniform1i(this.uHasNormal, this.hasNormal ? 1 : 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.hasNormal ? this.normalTexture : null);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);

    gl.uniform1i(this.uMode, 1);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.bindVertexArray(this.groundVao);
    if (this.ground) gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.enable(gl.CULL_FACE);

    if (this.indexCount) {
      if (this.doubleSided) gl.disable(gl.CULL_FACE);
      gl.uniform1i(this.uMode, this.aoOnly ? 2 : 0);
      gl.uniform1f(this.uCutoff, this.alphaCutoff);
      gl.bindVertexArray(this.vao);
      gl.drawElements(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_INT, 0);
    }
    gl.bindVertexArray(null);
  }

  /** Frees the GPU objects and the context. */
  destroy(): void {
    const gl = this.gl;
    gl.deleteBuffer(this.vbo);
    gl.deleteBuffer(this.ibo);
    gl.deleteBuffer(this.groundVbo);
    gl.deleteVertexArray(this.vao);
    gl.deleteVertexArray(this.groundVao);
    gl.deleteTexture(this.texture);
    gl.deleteTexture(this.normalTexture);
    gl.deleteProgram(this.program);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  private static linkProgram(gl: WebGL2RenderingContext, vs: string, fs: string): WebGLProgram {
    const compile = (type: number, source: string): WebGLShader => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'Shader compile failed.');
      return s;
    };
    const p = gl.createProgram()!;
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, 'aPos');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'Program link failed.');
    return p;
  }
}

