# SceneHold (`src/runtime/scene-hold.ts`)

This class manages the state transition between two scenes, allowing the currently running scene to pause and remain visible while a subsequent scene is loading.

## Look here to
- How to pause the current scene and hold its state while loading a new scene.
- How to resume the held scene after a load failure.
- How to signal that the current scene should be completely replaced by a new scene.
- What happens to `PhysicsWorld.main` when a scene is frozen.

## Not here
- The definition of `Scene` or `PhysicsWorld` objects; these come from `omega-game-engine`.
- The primary application entry point logic; this is handled in `[main.md](/main.md)`.

## How it works
### Freezing the scene
1. Call `freeze(scene: Scene | null)`: Checks if `this.held` is null and if `scene` is provided.
2. If conditions pass, it sets `this.held` to store the current `scene` and `PhysicsWorld.main`.
3. It sets `scene.isRunning = false`.
4. It sets `world.paused = true` if `world` exists.
5. It sets `PhysicsWorld.main = null`.

### Thawing the scene
1. Call `thaw()`: Checks if `this.held` is not null.
2. If held, it retrieves `scene` and `world` from `this.held`.
3. It sets `this.held = null`.
4. It sets `world.paused = false` if `world` exists.
5. It sets `PhysicsWorld.main = world`.
6. It sets `scene.isRunning = true`.

### Releasing the scene hold
1. Call `release()`: Sets `this.held = null`, discarding the held scene state.

## Changing it
### Modifying the physics world handling during hold
1. Modify the logic inside `freeze()` to handle `PhysicsWorld.main` differently when setting `this.held`.
2. Update `thaw()` to correctly re-establish the physics world state based on the new logic.
3. Ensure `release()` correctly clears `this.held` regardless of physics world state.

## Contracts & pitfalls
- `freeze()` will silently ignore calls if `this.held` is already set or if `scene` is null.
- `thaw()` relies on the stored `world` object being valid and correctly associated with the paused state.
- `release()` discards the held scene state completely; it does not return control to the previous scene.
- The system assumes that when `freeze()` is called, `PhysicsWorld.main` points to the correct world instance to be paused.

## Configuration
No configuration.
