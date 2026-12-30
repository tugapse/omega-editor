import { mat4 } from 'gl-matrix';

const SIZE = 1024;
/** Towards the sun; the shaders' SUN. */
const SUN: [number, number, number] = [0.4967, 0.7947, 0.3477];

/** The depth of the prop as the sun sees it, for its shadow. */
export class PreviewShadow {
  readonly texture: WebGLTexture;
  readonly viewProj = mat4.create();
  /** Side of one of its texels, in units. */
  texel = 0;
  private readonly target: WebGLFramebuffer;

  constructor(private readonly gl: WebGL2RenderingContext) {
    this.texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SIZE, SIZE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.target = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.texture, 0);
    gl.drawBuffers([gl.NONE]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  /**
   * Draws into it what stands inside a cylinder at the origin.
   * @param height The cylinder's height.
   * @param radius Its radius.
   * @param draw Draws it, with `viewProj`.
   */
  take(height: number, radius: number, draw: () => void): void {
    const gl = this.gl, reach = Math.hypot(radius, height / 2) * 1.05;
    const eye: [number, number, number] = [SUN[0] * reach * 2, height / 2 + SUN[1] * reach * 2, SUN[2] * reach * 2];
    mat4.multiply(this.viewProj, mat4.ortho(mat4.create(), -reach, reach, -reach, reach, 0, reach * 4), mat4.lookAt(mat4.create(), eye, [0, height / 2, 0], [0, 0, 1]));
    this.texel = (reach * 2) / SIZE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.target);
    gl.viewport(0, 0, SIZE, SIZE);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    draw();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  destroy(): void {
    this.gl.deleteFramebuffer(this.target);
    this.gl.deleteTexture(this.texture);
  }
}
