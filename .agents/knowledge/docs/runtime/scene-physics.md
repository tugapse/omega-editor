# ScenePhysics (`src/runtime/scene-physics.ts`)

This file manages the initialization and lifecycle of the physics world for a given scene, specifically integrating the Rapier physics backend when required.

## Look here to
- determine if a scene requires physics simulation (checking for bodies, colliders, or terrain).
- initiate the physics world for a scene before it starts playing.
- handle the loading of the Rapier backend asynchronously.
- understand the dependency on the `PhysicsWorld` and `RapierBackend` from `omega-game-engine`.

## Not here
- The definition of `Scene`, `RigidBodyBehaviour`, `ColliderBehaviour`, or `TerrainBehaviour` (these are imported from `omega-game-engine`).
- The actual implementation of the physics simulation logic (handled by `RapierBackend`).

## How it works
### Initializing Physics World
1. Call `ScenePhysics.needed(scene)` to check if the scene contains any objects with `RigidBodyBehaviour`, `ColliderBehaviour`, or `TerrainBehaviour`. If false, return `null`.
2. If physics is needed, check the global `rapier` promise. If it is null, initiate the loading of the Rapier backend by importing `@dimforge/rapier3d-compat` and calling `RapierBackend.load()`, storing the resulting promise in `rapier`.
3. Await the `rapier` promise to get the `RapierBackend`.
4. Create a new `PhysicsWorld` instance using the loaded backend.
5. Set `PhysicsWorld.main` to this new world.
6. Add the `world` as a behaviour to the input `scene`.
7. Return the `world`.
8. If any step fails, catch the error, reset `rapier` to `null`, log an error, and return `null`, allowing the scene to play without physics.

## Changing it
### Forcing Physics World Initialization
1. Modify the logic within `ScenePhysics.start(scene)` to bypass the check in `ScenePhysics.needed(scene)` if a specific configuration flag is set.
2. Ensure that if the physics world is manually initialized, the resulting `PhysicsWorld` is correctly added to the scene via `scene.addBehaviour(world)`.
3. Update any calling code (e.g., in `main.ts`) to handle the potential `null` return if physics initialization fails or is skipped.

## Contracts & pitfalls
- `ScenePhysics.start` must be called before the scene initializes its bodies and colliders.
- The global `rapier` promise must be managed correctly; if initialization fails, `rapier` is explicitly set to `null` to allow retries.
- The `PhysicsWorld.main` static property is set by this module and is relied upon by other parts of the engine.

## Configuration
No configuration.
