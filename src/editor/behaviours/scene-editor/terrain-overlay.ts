import { mat4, vec4 } from 'gl-matrix';
import { Camera, CanvasViewport } from 'omega-game-engine';

/**
 * A 2D canvas over the viewport for what the terrain tools draw on top of the
 * scene: the ramp being dragged and a cave draft's nodes (seen through the
 * ground). It lets the mouse through. Points are projected with the main
 * camera; they are in the renderer's pixels (like Mouse.mousePosition) and
 * drawn in CSS pixels.
 */
export class TerrainOverlay {
  /** Every overlay alive, so they can all be taken off the page at once. */
  private static readonly live = new Set<TerrainOverlay>();

  /**
   * Takes every overlay's canvas off the page (the viewport is gone: the
   * code view is open). Each comes back on its next frame.
   * @returns {void}
   */
  static releaseAll(): void {
    for (const overlay of TerrainOverlay.live) overlay.release();
  }

  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private readonly viewProj = mat4.create();

  /**
   * Creates an instance of TerrainOverlay.
   * @param {WebGL2RenderingContext} gl - The WebGL2 rendering context associated with the viewport.
   */
  constructor(private gl: WebGL2RenderingContext) {
    TerrainOverlay.live.add(this);
  }

  /**
   * Starts a frame: matches the viewport and clears it (null when there is no viewport).
   * @returns {CanvasRenderingContext2D | null} The 2D rendering context, or null if the overlay should be released.
   */
  begin(): CanvasRenderingContext2D | null {
    const target = this.gl.canvas as HTMLCanvasElement;
    // A viewport no longer on the page draws nothing over it.
    if (!target?.getBoundingClientRect || !target.isConnected) {
      this.release();
      return null;
    }
    if (!this.canvas) {
      this.canvas = document.createElement('canvas');
      Object.assign(this.canvas.style, { position: 'fixed', pointerEvents: 'none', zIndex: '1' });
      document.body.appendChild(this.canvas);
      this.ctx = this.canvas.getContext('2d');
    }
    const r = target.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const s = this.canvas.style;
    s.left = `${r.left}px`; s.top = `${r.top}px`; s.width = `${r.width}px`; s.height = `${r.height}px`;
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    const ctx = this.ctx!;
    // Drawn in the renderer's pixels, scaled to the canvas.
    const k = w / Math.max(CanvasViewport.rendererWidth, 1);
    ctx.setTransform(k, 0, 0, h / Math.max(CanvasViewport.rendererHeight, 1), 0, 0);
    ctx.clearRect(0, 0, CanvasViewport.rendererWidth, CanvasViewport.rendererHeight);
    const camera = Camera.mainCamera;
    if (camera) mat4.multiply(this.viewProj, camera.projectionMatrix, camera.viewMatrix);
    return ctx;
  }

  /**
   * How many pixels of the canvas there are to one renderer pixel (for line widths).
   * @returns {number} The pixel scale factor.
   */
  get pixelScale(): number {
    return Math.max(CanvasViewport.rendererWidth, 1) / Math.max((this.gl.canvas as HTMLCanvasElement).clientWidth || 1, 1);
  }

  /**
   * Projects a world point into the renderer's pixel coordinates.
   * @param {ArrayLike<number>} p - The world point coordinates [x, y, z, w].
   * @returns {[number, number] | null} The projected pixel coordinates [x, y], or null if the point is behind the camera.
   */
  project(p: ArrayLike<number>): [number, number] | null {
    const c = vec4.transformMat4(vec4.create(), [p[0], p[1], p[2], 1], this.viewProj);
    if (c[3] <= 0.01) return null;
    return [(c[0] / c[3] * 0.5 + 0.5) * CanvasViewport.rendererWidth, (0.5 - c[1] / c[3] * 0.5) * CanvasViewport.rendererHeight];
  }

  /**
   * Takes the canvas off the page (begin() puts a new one back).
   * @returns {void}
   */
  release(): void {
    this.canvas?.remove();
    this.canvas = null;
    this.ctx = null;
  }

  /**
   * Cleans up the overlay, releasing the canvas and removing itself from the live set.
   * @returns {void}
   */
  destroy(): void {
    this.release();
    TerrainOverlay.live.delete(this);
  }
}