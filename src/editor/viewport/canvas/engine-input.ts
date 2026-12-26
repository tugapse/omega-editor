import { Engine, Input } from 'omega-game-engine';

/**
 * The keys, mouse and controllers of the editor's engine. A project's scripts bring an engine of
 * their own once they load: it takes the canvas over from the one before.
 */
export class EngineInput {
  private engine: Engine | null = null;

  constructor(private readonly canvas: HTMLCanvasElement) {}

  /** Makes an engine the one that hears the canvas. The same one again changes nothing. */
  listen(engine: Engine): void {
    const before = this.engine;
    if (before === engine) return;
    this.engine = engine;
    if (before) EngineInput.letGo(before);
    engine.initialize(this.canvas);
    engine.isFocused = this.canvas.ownerDocument.activeElement === this.canvas;
  }

  /**
   * Updates the engine. It would clear the frame's keys and mouse by itself, but the editor's tools
   * read them after it: the loop clears them at the end. The game's actions are only looked at while it runs.
   */
  update(engine: Engine, delta: number, playing: boolean): void {
    this.listen(engine);
    const { autoUpdateInput } = engine;
    if (autoUpdateInput && playing) Input.update();
    engine.autoUpdateInput = false;
    try {
      engine.update(delta);
    } finally {
      engine.autoUpdateInput = autoUpdateInput;
    }
  }

  /** Stops it hearing the canvas; its scene, which the next engine may show, is left alone. */
  private static letGo(engine: Engine): void {
    engine['scene'] = undefined as never;
    engine.destroy();
  }
}
