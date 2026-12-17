import {
  ColliderBehaviour,
  PhysicsWorld,
  RapierBackend,
  RigidBodyBehaviour,
  Scene,
  TerrainBehaviour,
} from 'omega-game-engine';

/** Rapier, loaded the first time a scene with physics plays. */
let rapier: Promise<RapierBackend> | null = null;

/** A scene's physics. */
export class ScenePhysics {
  /**
   * Whether a scene needs a physics world: it has a body, a collider or a terrain.
   * @param scene The scene to check.
   */
  static needed(scene: Scene): boolean {
    return scene.objects.some(
      (e) =>
        e.getBehaviour(RigidBodyBehaviour) ||
        e.getBehaviour(ColliderBehaviour) ||
        e.getBehaviour(TerrainBehaviour),
    );
  }

  /**
   * Makes the physics world of a scene about to play, and makes it the main one.
   * To be called before the scene initialises: bodies and colliders join the world then.
   * The world is one of the scene's behaviours, so it goes with the scene.
   * @param scene The scene.
   * @returns The world, or null when the scene needs none or Rapier did not load.
   */
  static async start(scene: Scene): Promise<PhysicsWorld | null> {
    if (!ScenePhysics.needed(scene)) return null;
    try {
      rapier ??= import('@dimforge/rapier3d-compat').then((m) => RapierBackend.load(m.default));
      const world = new PhysicsWorld(await rapier);
      PhysicsWorld.main = world;
      scene.addBehaviour(world);
      return world;
    } catch (err) {
      rapier = null;
      console.error('[physics] Rapier did not load; the scene plays without physics.', err);
      return null;
    }
  }
}

