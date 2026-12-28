# PlaySceneHost (`src/editor/scene/play-scene-host.ts`)

Manages the transition and lifecycle of switching scenes within the editor environment, integrating persistent game data with the `omega-game-engine` scene lifecycle.

## Look here to
- debug why a scene switch fails to render in the editor viewport
- update how physics are initialized or shut down during a scene transition
- change how the `SceneHold` state persists or restores the original editor view
- modify which loading screen logic is applied when a user tests a specific scene

## Not here
- Defining the underlying game file structure: see [game-build/game-format.ts](/src/game-build/game-format.md).
- Sound playback engine implementation: see [runtime/game-sound.ts](/src/runtime/game-sound.md).
- Physics world setup logic: see [runtime/scene-physics.ts](/src/runtime/scene-physics.md).

## How it works
### Preparing a scene for preview
1. `prepare` is called with a scene name.
2. `SceneHold` either `stepAside` (if hidden behind a screen) or `freeze`s the current viewport scene to preserve its state.
3. The raw scene data is retrieved via `source.loadScene` and instantiated via `SceneManager.loadScene`.
4. `PrefabInstances.refreshAll` resolves external prefab dependencies.
5. `ScenePhysics.start` initializes the physics simulation, and `GameSound.start` initiates the audio environment.

### Activating the prepared scene
1. `activate` is triggered once `prepare` resolves.
2. `SceneHold.release` cleans up the frozen viewport.
3. `source.show` injects the newly loaded `Scene` and `PhysicsWorld` into the active editor viewport.

## Changing it
### Integrating new lifecycle dependencies
1. Add the initialization logic in `prepare` before returning the `Scene`.
2. Ensure any cleanup is handled by the `SceneHost` contract or local state if the engine doesn't automatically dispose of it.
3. Update `failed` to catch and report errors from the new dependency if necessary.

## Contracts & pitfalls
- `prepare` assumes that the `name` provided always exists in `source.scenes`; if the lookup fails, it will throw a null pointer exception.
- `SceneHold` must be explicitly released in `activate` or thawed in `failed` to prevent the editor viewport from remaining in a frozen or invalid state.
- `PhysicsWorld` and `SoundSettings` are treated as volatile; they are re-initialized on every `prepare` call, ignoring any previous state from the editor instance.

## No configuration.
