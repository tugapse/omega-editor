import * as OmegaEngine from 'omega-game-engine';
import { Engine } from 'omega-game-engine';

/** Makes the project's engine. */
export class PlayerEngine {
  /**
   * Makes the project's engine: its scripts' `Game` class, or the plain engine
   * when the project has no scripts. The compiled scripts read the engine from
   * `window['omega-game-engine']`, so theirs is this one.
   * @param scriptsUrl The compiled scripts, or null.
   */
  static async create(scriptsUrl: string | null): Promise<Engine> {
    (window as unknown as Record<string, unknown>)['omega-game-engine'] = OmegaEngine;
    let engine = new Engine();
    if (scriptsUrl) {
      const { Game } = await import(scriptsUrl);
      engine = Game && new Game();
      if (!(engine instanceof Engine)) throw new Error("The game's scripts do not export a class Game that extends Engine.");
    }
    engine.registerDependencies();
    return engine;
  }
}

