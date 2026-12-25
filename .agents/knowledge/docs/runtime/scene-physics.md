# ScenePhysics (`src/runtime/scene-physics.ts`)

This file manages the initialization and lifecycle of the physics world for a scene, specifically handling the loading of the Rapier backend based on the project's dimension.

## Look here to
- determine if a scene requires a physics world based on its components.
- initiate the physics world for a scene before it starts playing.
- check which physics backend (2D or 3D) is being used for a given project.
- find out why a scene might start without physics if it appears to need it.

## Not here
- The definition of `Scene` or its objects, which are checked for physics components.
- The specific implementation details of `RigidBodyBehaviour`, `ColliderBehaviour`, `TerrainBehaviour`, or `TilemapBehaviour`.
- How the physics world is used after it has been started, which is managed by the `PhysicsWorld` instance.

## How it works
### Starting the physics world
1. Check if the scene requires physics using `ScenePhysics.needed(scene)`. If false, return `null`.
2. Determine the required backend: if `ScenePhysics.dimension` is `'2d'`, use `rapier2d` (loading `Rapier2DBackend`); otherwise, use `rapier` (loading `RapierBackend`). The backend promise is loaded only once via the lazy initialization pattern (`rapier2d ??= ...`).
3. Await the selected backend promise.
4. Create a new `PhysicsWorld` instance, passing the loaded backend and the scene's physics configuration derived from `scene.physics.over(ScenePhysics.options)`.
5. Set `PhysicsWorld.main` to this new world.
6. Add the `world` as a behaviour to the `scene`.
7. Return the `world`.
8. If any error occurs during loading or creation, reset `rapier` and `rapier2d` to `null`, log an error, and return `null`.

## Changing it
### Switching the physics backend implementation
1. Modify the import paths within `ScenePhysics.start` to point to a different physics engine implementation instead of `../../build/rapier/rapier2d` or `../../build/rapier/rapier3d`.
2. Update the corresponding backend loading logic within `ScenePhysics.start` to instantiate the new backend type.
3. Ensure that the new backend adheres to the expected interface required by `PhysicsWorld`.

## Contracts & pitfalls
- `ScenePhysics.dimension` must accurately reflect the project's dimensionality (`'2d'` or `'3d'`) for the correct backend to be initialized.
- `ScenePhysics.start` must be called *before* the scene initializes, as bodies and colliders join the world during initialization.
- If `rapier` or `rapier2d` fail to load, the system falls back to running the scene without physics, and the global state variables (`rapier`, `rapier2d`) are reset to `null`.

## Configuration
No configuration.
