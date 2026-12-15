import { CanvasViewport, Engine } from 'omega-game-engine';

/**
 * Keeps the canvas as big as its place on the page, in CSS pixels as in the
 * editor, so scripts that compare the mouse with the viewport see the same.
 */
export class PlayerViewport {
  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly gl: WebGL2RenderingContext,
    private readonly engine: Engine,
  ) {}

  private sized: unknown = null;

  /** Before each frame: follows the page's size, and gives a new scene's pipeline the size. */
  update(): void {
    const width = Math.max(1, this.canvas.clientWidth);
    const height = Math.max(1, this.canvas.clientHeight);
    const scene = this.engine.currentScene;
    const changed = this.canvas.width !== width || this.canvas.height !== height;
    if (changed) {
      this.canvas.width = width;
      this.canvas.height = height;
      this.gl.viewport(0, 0, width, height);
      CanvasViewport.rendererWidth = width;
      CanvasViewport.rendererHeight = height;
    }
    if (scene && (changed || scene !== this.sized)) {
      scene.renderPipeline.resize(width, height);
      this.sized = scene;
    }
  }
}
