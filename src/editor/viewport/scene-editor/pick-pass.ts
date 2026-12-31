import { OffscreenPass } from 'omega-game-engine';

/**
 * An offscreen pass with a finer depth buffer. With the 16 bits of the usual one, things less than
 * a metre apart, such as a lawn over a terrain, are in the same place when seen from 100 metres.
 */
export class PickPass extends OffscreenPass {
  private fine: WebGLRenderbuffer | null = null;
  private fitted: [number, number] = [0, 0];

  constructor(private readonly context: WebGL2RenderingContext) {
    super(context);
  }

  override begin(texture: WebGLTexture, width: number, height: number, clear?: readonly [number, number, number, number]): void {
    super.begin(texture, width, height, clear);
    const gl = this.context;
    this.fine ??= gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, this.fine);
    if (this.fitted[0] !== width || this.fitted[1] !== height) {
      this.fitted = [width, height];
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, width, height);
    }
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.fine);
    gl.bindRenderbuffer(gl.RENDERBUFFER, null);
    gl.clear(gl.DEPTH_BUFFER_BIT);
  }

  override destroy(): void {
    if (this.fine) this.context.deleteRenderbuffer(this.fine);
    this.fine = null;
    this.fitted = [0, 0];
    super.destroy();
  }
}
