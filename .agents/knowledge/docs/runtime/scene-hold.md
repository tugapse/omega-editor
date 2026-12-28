# SceneHold (`src/runtime/scene-hold.ts`)

Manages the temporary suspension of a `Scene` and its `PhysicsWorld` to prevent interference with new scene initialization and loading processes.

## Look here to
- debug why the game world pauses unexpectedly during scene transitions
- fix issues where physics bodies from an old scene are still being processed during load
- trace when `PhysicsWorld.main` becomes null
- ensure a scene resumes correctly after a failed loading attempt

## Not here
- Loading the actual scene assets or textures: handled in the main orchestration logic ([main.ts](/main.ts)).
- Physics body cleanup or re-parenting: handled by the `omega-game-engine` framework.

## How it works

### Freezing a scene
1. `freeze` checks if a scene is already held; if so, it exits early.
2. The active `PhysicsWorld` is cached in `this.held` and its `paused` state set to `true`.
3. `scene.isRunning` is set to `false` and `PhysicsWorld.main` is set to `null` to decouple the scene.

### Recovering a scene
1. `thaw` checks for an existing `held` object.
2. If present, it restores the original `PhysicsWorld` to `PhysicsWorld.main`, unpauses the world, and sets `scene.isRunning` back to `true`.
3. The reference to `held` is cleared.

### Releasing a scene
1. `release` clears the `held` reference, effectively discarding the reference to the old scene so it can be garbage collected after the new scene takes over.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- `PhysicsWorld.main = null` is a hard requirement for this class to prevent new game objects from attaching to the frozen world.
- `freeze` is idempotent regarding subsequent calls; it will not override the first scene currently held until `release` or `thaw` is called.
- Does not automatically dispose of the `Scene` object; it only manages the execution state and global physics pointer.

## Configuration
No configuration.
