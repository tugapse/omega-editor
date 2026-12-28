import { PhysicsWorld, Scene } from 'omega-game-engine';

/**
 * Keeps the running scene still, but on screen, while the next one loads.
 * Its physics world stops being the main one meanwhile: bodies join the main
 * world as they are built, and the next scene's must not join this one's.
 */
export class SceneHold {
  private held: { scene: Scene; world: PhysicsWorld | null } | null = null;

  /**
   * Stops a scene. Does nothing when one is held already (a newer request while loading).
   * @param scene The scene that is running, if any.
   */
  freeze(scene: Scene | null): void {
    if (this.held || !scene) return;
    const world = PhysicsWorld.main;
    this.held = { scene, world };
    scene.isRunning = false;
    if (world) world.paused = true;
    PhysicsWorld.main = null;
  }

  /**
   * For a scene that goes on running while the next one is built, the loading
   * screen: only its physics world stops being the main one.
   */
  stepAside(): void {
    PhysicsWorld.main = null;
  }

  /** The next scene did not load: the held one goes on where it was. */
  thaw(): void {
    if (!this.held) return;
    const { scene, world } = this.held;
    this.held = null;
    if (world) world.paused = false;
    PhysicsWorld.main = world;
    scene.isRunning = true;
  }

  /** The next scene took over: there is nothing to go back to. */
  release(): void {
    this.held = null;
  }
}
