import {
  ColliderBehaviour,
  PhysicsBackend,
  PhysicsWorld,
  PhysicsWorldOptions,
  Rapier2DBackend,
  RapierBackend,
  RigidBodyBehaviour,
  Scene,
  TerrainBehaviour,
  TilemapBehaviour,
} from 'omega-game-engine';
import type { ProjectDimension } from './project-settings';

/** Rapier (3D, or 2D for 2D projects), loaded the first time a scene with physics plays. Made by scripts/rapier.mjs. */
let rapier: Promise<PhysicsBackend> | null = null;
let rapier2d: Promise<PhysicsBackend> | null = null;

/** A scene's physics. */
export class ScenePhysics {
  /** The project's kind: a 2D project's worlds are Rapier 2D (the XY plane). Set from its settings. */
  static dimension: ProjectDimension = '3d';
  /** The project's gravity and steps, for the worlds started from now on; a scene may have its own. */
  static options: PhysicsWorldOptions = {};

  /**
   * Whether a scene needs a physics world: it has a body, a collider or a terrain.
   * @param scene The scene to check.
   */
  static needed(scene: Scene): boolean {
    return scene.objects.some(
      (e) =>
        e.getBehaviour(RigidBodyBehaviour) ||
        e.getBehaviour(ColliderBehaviour) ||
        e.getBehaviour(TerrainBehaviour) ||
        e.getBehaviour(TilemapBehaviour)?.['solid'],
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
      const backend = ScenePhysics.dimension === '2d'
        ? (rapier2d ??= import('../../build/rapier/rapier2d').then((m) => Rapier2DBackend.load(m.default)))
        : (rapier ??= import('../../build/rapier/rapier3d').then((m) => RapierBackend.load(m.default)));
      const world = new PhysicsWorld(await backend, scene.physics.over(ScenePhysics.options));
      PhysicsWorld.main = world;
      scene.addBehaviour(world);
      return world;
    } catch (err) {
      rapier = rapier2d = null;
      console.error('[physics] Rapier did not load; the scene plays without physics.', err);
      return null;
    }
  }
}

