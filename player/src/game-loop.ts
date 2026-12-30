import { Camera, Engine, InputFrame } from 'omega-game-engine';
import { PlayerViewport } from './player-viewport';
import { GameCamera } from '../../src/runtime/game-camera';

/** The longest step a frame takes, in seconds: coming back from another tab is not one huge step. */
const MAX_STEP = 0.1;

export type Rgba = [number, number, number, number];

/** Runs the engine once per screen refresh. */
export class GameLoop {
  private last = 0;
  private lastError = '';

  constructor(
    private readonly gl: WebGL2RenderingContext,
    private readonly engine: Engine,
    private readonly viewport: PlayerViewport,
    private readonly background: Rgba,
    /** Told when the scene has (or no longer has) a camera to draw through. */
    private readonly onCamera: (found: boolean) => void,
  ) {}

  start(): void {
    requestAnimationFrame(this.frame);
  }

  private readonly frame = (now: number): void => {
    const step = this.last ? Math.min((now - this.last) / 1000, MAX_STEP) : 0;
    this.last = now;
    this.viewport.update();
    const ready = this.pickCamera();
    this.guard(() => this.engine.update(step));
    if (ready) this.guard(() => this.draw());
    InputFrame.clear();
    requestAnimationFrame(this.frame);
  };

  private pickCamera(): boolean {
    const scene = this.engine.currentScene;
    if (!scene) return false;
    const camera = GameCamera.pick(scene.objects, Camera.mainCamera, true);
    this.onCamera(!!camera);
    if (!camera) return false;
    if (Camera.mainCamera !== camera) Camera.setMainCamera(camera);
    GameCamera.fit(camera, this.gl.canvas.width, this.gl.canvas.height);
    return true;
  }

  private draw(): void {
    const { gl } = this;
    gl.clearColor(...this.background);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    this.engine.render(this.background);
  }

  /** An error in a script does not stop the game; the same one is logged once, not every frame. */
  private guard(run: () => void): void {
    try {
      run();
    } catch (error) {
      const text = String(error);
      if (text !== this.lastError) console.error(error);
      this.lastError = text;
    }
  }
}
