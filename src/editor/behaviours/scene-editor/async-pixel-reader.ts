/**
 * Reads one pixel of the bound framebuffer without waiting for the GPU:
 * `request` copies it into a pixel buffer and sets a fence, and `poll`
 * hands the value back once the GPU got there (a frame or two later).
 * A plain readPixels would stall until the whole frame is drawn, which with
 * a heavy scene (terrains filling the view) costs that frame's GPU time.
 */
/**
 * Manages asynchronous reading of a single pixel from the WebGL framebuffer.
 * This class allows requesting pixel data without blocking the main thread
 * while waiting for the GPU to complete the rendering operation.
 */
export class AsyncPixelReader {
  private buffer: WebGLBuffer | null = null;
  private fence: WebGLSync | null = null;
  private readonly pixel = new Uint8Array(4);

  /**
   * Creates an instance of AsyncPixelReader.
   * @param gl The WebGL2RenderingContext to use for all operations.
   */
  constructor(private readonly gl: WebGL2RenderingContext) {}

  /**
   * Whether a read is still on its way (no new request is taken until it lands).
   * @returns True if a pending read request exists, false otherwise.
   */
  get busy(): boolean {
    return this.fence !== null;
  }

  /**
   * Starts reading pixel (x, y) of the framebuffer bound now. False while busy.
   * @param x The x-coordinate of the pixel to read.
   * @param y The y-coordinate of the pixel to read.
   * @returns True if the request was successfully initiated, false if the reader is currently busy.
   */
  request(x: number, y: number): boolean {
    if (this.fence) return false;
    const gl = this.gl;
    if (!this.buffer) {
      this.buffer = gl.createBuffer();
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, this.buffer);
      gl.bufferData(gl.PIXEL_PACK_BUFFER, 4, gl.STREAM_READ);
    }
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, this.buffer);
    gl.readPixels(Math.floor(x), Math.floor(y), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, 0);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    this.fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    return true;
  }

  /**
   * The pixel (RGBA) once its read has landed, else null. Never waits.
   * @returns The pixel data as a Uint8Array (RGBA), or null if the read has not completed.
   */
  poll(): Uint8Array | null {
    const gl = this.gl;
    if (!this.fence || gl.getSyncParameter(this.fence, gl.SYNC_STATUS) !== gl.SIGNALED) return null;
    gl.deleteSync(this.fence);
    this.fence = null;
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, this.buffer);
    gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, this.pixel);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    return this.pixel;
  }

  /**
   * Cleans up all associated WebGL resources (fence and buffer).
   */
  destroy(): void {
    if (this.fence) this.gl.deleteSync(this.fence);
    if (this.buffer) this.gl.deleteBuffer(this.buffer);
    this.fence = null;
    this.buffer = null;
  }
}