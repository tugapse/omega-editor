/**
 * Measures how long the GPU spends on a frame with timer queries
 * (EXT_disjoint_timer_query_webgl2), read back a few frames later without
 * waiting. Unavailable in some browsers: `supported` is then false.
 */
export class GpuTimer {
  private readonly ext: { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number } | null;
  private readonly pending: WebGLQuery[] = [];
  private running: WebGLQuery | null = null;
  private total = 0;
  private count = 0;

  /**
   * Creates an instance of GpuTimer.
   * @param gl The WebGL2RenderingContext to use for queries.
   */
  constructor(private readonly gl: WebGL2RenderingContext) {
    this.ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  }

  /**
   * Checks if the required GPU timer extension is supported by the context.
   * @returns {boolean} True if the extension is available, false otherwise.
   */
  get supported(): boolean {
    return !!this.ext;
  }

  /**
   * Starts timing this frame's GPU work (skipped while too many are on their way).
   */
  begin(): void {
    if (!this.ext || this.running || this.pending.length >= 4) return;
    const q = this.gl.createQuery();
    if (!q) return;
    this.gl.beginQuery(this.ext.TIME_ELAPSED_EXT, q);
    this.running = q;
  }

  /**
   * Ends the current frame's GPU timing measurement.
   */
  end(): void {
    if (!this.ext || !this.running) return;
    this.gl.endQuery(this.ext.TIME_ELAPSED_EXT);
    this.pending.push(this.running);
    this.running = null;
  }

  /**
   * Collects the finished queries (call once a frame).
   * This polls for results without blocking the main thread.
   */
  poll(): void {
    if (!this.ext) return;
    const gl = this.gl;
    const disjoint = gl.getParameter(this.ext.GPU_DISJOINT_EXT);
    while (this.pending.length) {
      const q = this.pending[0];
      if (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break;
      const ns = gl.getQueryParameter(q, gl.QUERY_RESULT) as number;
      if (!disjoint) { this.total += ns / 1e6; this.count++; }
      gl.deleteQuery(q);
      this.pending.shift();
    }
  }

  /**
   * Calculates and resets the average GPU time (ms) since the last call.
   * @returns {number | null} The average time in milliseconds, or null if no samples have been taken.
   */
  takeAverage(): number | null {
    if (!this.count) return null;
    const avg = this.total / this.count;
    this.total = 0;
    this.count = 0;
    return avg;
  }
}