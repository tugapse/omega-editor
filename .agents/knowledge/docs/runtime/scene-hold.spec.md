# SceneHoldSpec (`src/runtime/scene-hold.spec.ts`)

This file contains unit tests verifying the behavior of the `SceneHold` class regarding pausing, freezing, and releasing game scenes and their associated physics worlds.

## Look here to
- verify the exact state changes when `SceneHold.freeze(scene)` is called
- check the behavior of `SceneHold.release()` after a scene has been frozen
- confirm that `SceneHold.thaw()` correctly restores the previous state after freezing
- test the scenario where a new physics world is introduced after a scene is frozen

## Not here
- The implementation details of `SceneHold` itself (refer to [runtime/scene-hold.md] if it exists)
- The definition or usage of `PhysicsWorld` or `Scene` objects (defined in `omega-game-engine`)

## How it works
### Testing freezing and world isolation
1. A `scene` and `physics` world are initialized.
2. `new SceneHold().freeze(scene)` is called, which asserts `scene.isRunning` becomes false and `physics.paused` becomes true, and `PhysicsWorld.main` is set to null.
3. A sequence of freezing, replacing `PhysicsWorld.main`, and re-freezing is tested, followed by `hold.thaw()`, asserting the original physics world is restored and the scene is running again.
4. A final test verifies that calling `hold.release()` followed by `hold.thaw()` leaves the scene stopped, indicating no state restoration is possible after release.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test relies on `PhysicsWorld.main` being correctly managed and reset via `afterEach(() => (PhysicsWorld.main = null))`.
- The test assumes that calling `hold.release()` permanently invalidates the state held by `SceneHold`.

## Configuration
No configuration.
