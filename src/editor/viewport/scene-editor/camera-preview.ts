import { Camera, Resources, SceneEntity } from 'omega-game-engine';

/** The render texture the selected camera draws into for the preview. */
export const PREVIEW_TEXTURE = 'omega-editor-camera-preview';

/** The preview box in canvas pixels (GL: y from the bottom). */
export interface PreviewRect {
  /** X coordinate of the preview box. */
  x: number;
  /** Y coordinate of the preview box. */
  y: number;
  /** Width of the preview box. */
  width: number;
  /** Height of the preview box. */
  height: number;
}

const VS = `#version 300 es
out vec2 v_uv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  v_uv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;
const FS = `#version 300 es
precision mediump float;
in vec2 v_uv;
uniform sampler2D u_tex;
out vec4 color;
void main() { color = vec4(texture(u_tex, v_uv).rgb, 1.0); }`;

/**
 * A small picture of what the selected camera sees, in a corner of the
 * Scene view (Unity's camera preview). The camera draws into a render texture
 * only for the frame (`begin` before the scene renders, `end` after), so
 * nothing about it is saved.
 * @class CameraPreview
 */
export class CameraPreview {
  private program: WebGLProgram | null = null;
  private vao: WebGLVertexArrayObject | null = null;
  private camera: Camera | null = null;
  private saved: { targetTexture: string; targetWidth: number; targetHeight: number } | null = null;
  private rect: PreviewRect | null = null;

  /**
   * @param gl The WebGL2RenderingContext used for rendering operations.
   */
  constructor(private readonly gl: WebGL2RenderingContext) {}

  /**
   * Before the scene renders: a selected camera (other than the one the
   * view looks through) also draws into the preview texture.
   * @param selected The selected scene entity, expected to be a Camera.
   * @param ratio The aspect ratio for calculating the preview size.
   */
  begin(selected: SceneEntity | null | undefined, ratio: number): void {
    this.camera = null;
    this.rect = null;
    if (!(selected instanceof Camera) || selected === Camera.mainCamera || !selected.active || !selected.scene) return;
    const gl = this.gl;
    const rect = CameraPreview.rect(gl.drawingBufferWidth, gl.drawingBufferHeight, ratio);
    if (!rect) return;
    this.camera = selected;
    this.rect = rect;
    // A camera that already draws into its own texture is shown from that.
    if (selected.targetTexture) return;
    this.saved = { targetTexture: selected.targetTexture, targetWidth: selected.targetWidth, targetHeight: selected.targetHeight };
    selected.targetTexture = PREVIEW_TEXTURE;
    selected.targetWidth = rect.width;
    selected.targetHeight = rect.height;
  }

  /** After the scene rendered: the camera gets its settings back and the preview is drawn. */
  end(): void {
    const camera = this.camera;
    if (!camera) return;
    const name = camera.targetTexture;
    if (this.saved) {
      camera.targetTexture = this.saved.targetTexture;
      camera.targetWidth = this.saved.targetWidth;
      camera.targetHeight = this.saved.targetHeight;
      this.saved = null;
    }
    this.camera = null;
    const texture = Resources.for(this.gl).getRenderTexture(name).glTexture;
    if (texture && this.rect) this.draw(texture, this.rect);
  }

  /**
   * Cleans up WebGL resources associated with this preview instance.
   */
  destroy(): void {
    const gl = this.gl;
    if (this.program) gl.deleteProgram(this.program);
    if (this.vao) gl.deleteVertexArray(this.vao);
    this.program = null;
    this.vao = null;
  }

  /**
   * Draws the provided texture onto the canvas within the specified rectangle,
   * including a border.
   * @param texture The WebGLTexture to draw.
   * @param r The rectangle defining the drawing area.
   */
  private draw(texture: WebGLTexture, r: PreviewRect): void {
    const gl = this.gl;
    const program = this.ensureProgram();
    if (!program) return;
    const viewport = gl.getParameter(gl.VIEWPORT) as Int32Array;
    const scissor = gl.isEnabled(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);

    // A frame around it.
    const b = 2;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(r.x - b, r.y - b, r.width + 2 * b, r.height + 2 * b);
    gl.clearColor(0.08, 0.09, 0.12, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disable(gl.SCISSOR_TEST);

    gl.viewport(r.x, r.y, r.width, r.height);
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(gl.getUniformLocation(program, 'u_tex'), 0);
    gl.bindVertexArray(this.vao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);

    gl.viewport(viewport[0], viewport[1], viewport[2], viewport[3]);
    if (scissor) gl.enable(gl.SCISSOR_TEST);
    gl.enable(gl.DEPTH_TEST);
  }

  /**
   * Compiles and links the necessary shaders and sets up the VAO for drawing the preview texture.
   * @returns The compiled WebGLProgram, or null if compilation/linking fails.
   */
  private ensureProgram(): WebGLProgram | null {
    if (this.program) return this.program;
    const gl = this.gl;
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.warn('[camera preview]', gl.getShaderInfoLog(s));
        return null;
      }
      return s;
    };
    const vs = compile(gl.VERTEX_SHADER, VS);
    const fs = compile(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return null;
    const p = gl.createProgram()!;
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.warn('[camera preview]', gl.getProgramInfoLog(p));
      gl.deleteProgram(p);
      return null;
    }
    this.program = p;
    this.vao = gl.createVertexArray();
    return p;
  }

  /**
   * Where the preview goes: the bottom-right corner, a quarter of the
   * viewport's width (at most 360 px), with the given shape, `margin` from the edges.
   * @param canvasWidth The total width of the canvas.
   * @param canvasHeight The total height of the canvas.
   * @param ratio The aspect ratio of the preview.
   * @param margin The margin to leave from the edges.
   * @returns The calculated PreviewRect, or null if dimensions are too small or ratio is invalid.
   */
  static rect(canvasWidth: number, canvasHeight: number, ratio: number, margin = 12): PreviewRect | null {
    if (canvasWidth < 200 || canvasHeight < 150 || !(ratio > 0)) return null;
    let width = Math.min(Math.round(canvasWidth * 0.25), 360);
    let height = Math.round(width / ratio);
    const maxH = Math.round(canvasHeight * 0.4);
    if (height > maxH) {
      height = maxH;
      width = Math.round(height * ratio);
    }
    return { x: canvasWidth - width - margin, y: margin, width, height };
  }
}