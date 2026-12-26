import { Input, InputMapConfig } from 'omega-game-engine';

/** A game's input: the project's actions, and the controllers already paired. */
export class GameInput {
  /** Gives the engine the project's actions, each map on or off as it starts. */
  static apply(config: InputMapConfig): void {
    Input.loadMap(config);
  }

  /**
   * When a game starts: its actions as the project has them (a script may have changed them in
   * the last Play), and the Joy-Cons this browser was already allowed to use.
   */
  static start(config: InputMapConfig): void {
    GameInput.apply(config);
    Input.reconnectControllers().catch((error) => console.warn('Controllers paired before could not be connected.', error));
  }

  /** When it stops: nothing goes on vibrating. */
  static stop(): void {
    for (let player = 0; player < Input.controllers.slotCount; player++) void Input.stopRumble(player).catch(() => false);
  }
}
