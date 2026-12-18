# GameSoundSpec (`src/runtime/game-sound.spec.ts`)

This file contains unit tests verifying the behavior of `GameSound` related to scene audio management within the game engine context.

## Look here to
- verify that `GameSound.start(scene)` returns a consistent instance for a given scene
- confirm that `GameSound.hear(scene)` correctly sets the active scene's audio context
- test the lifecycle management of scene audio when a scene is destroyed
- check the logic determining if a scene should emit sound immediately upon creation using `GameSound.soundsOnStart()`

## Not here
- The implementation details of `GameSound` itself (see [./game-sound.md](/src/runtime/game-sound.md)).
- The definition of `Scene`, `SceneEntity`, `AudioEmitterBehaviour`, or `Sound` (see `omega-game-engine` imports).

## How it works
### Testing SceneAudio Instantiation
1. A `Scene` is created using `sceneWith()`, which optionally populates it with `AudioEmitterBehaviour` instances.
2. `GameSound.start(scene)` is called twice; the test asserts that the returned values are strictly equal, confirming singleton behavior per scene.
3. The test verifies that exactly one behaviour instance within the scene is an instance of `SceneAudio`.

### Testing Scene Audio Context Switching
1. A scene is created and `audio = GameSound.start(scene)` is called.
2. `GameSound.hear(scene)` is called, which sets `Sound.scene` to the returned audio instance.
3. The test asserts `Sound.scene` matches the audio instance.
4. `scene.destroy()` is called, and the test asserts `Sound.scene` is set back to `null`.

### Testing Sounds On Start Logic
1. `GameSound.soundsOnStart()` is called with various configurations of scenes created via `sceneWith()`.
2. The test asserts `False` when no clips are provided or when specific flags (`playOnStart: false`, `active: false`) are set on the emitters.
3. The test asserts `True` when clips are provided to the scene emitters.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test relies on `afterEach(() => Sound.setScene(null))` to ensure a clean state between tests.
- The test assumes `Sound.scene` is the authoritative global state for the currently heard scene.
- The `sceneWith` helper function must correctly instantiate `SceneEntity` and apply `AudioEmitterBehaviour` fields for the tests to be valid.

## Configuration
No configuration.
