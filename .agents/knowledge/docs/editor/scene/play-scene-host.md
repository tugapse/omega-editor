# PlaySceneHost (`src/editor/scene/play-scene-host.ts`)

This class implements `SceneHost` to manage the lifecycle of scenes when playing a project within the editor environment, handling loading, physics initialization, and sound setup.

## Look here to
- how to load a specific scene by name in the editor play mode
- what happens when scene loading fails during editor playback
- how to initialize physics and sound systems for a scene being played
- where to find the list of available scene names for the editor host

## Not here
- The definition of `GameScene` structure: see [game-build/game-format.md](/game-build/game-format.md).
- The implementation details of scene serialization: see `JsonSerializedData` in `omega-game-engine`.
- The logic for sound settings retrieval: see [runtime/sound-settings-reader.ts](/runtime/sound-settings-reader.md).

## How it works
### Preparing a Scene
1. `prepare(name)` is called, which first freezes the current scene state using `this.hold.freeze(this.source.current())`.
2. It finds the target scene ID from `this.source.scenes` matching the input `name`.
3. It asynchronously loads the serialized scene data using `this.source.loadScene(id)` and then calls `SceneManager.loadScene(gl, ...)` to create the `Scene`.
4. It refreshes all prefab instances in the loaded scene by calling `PrefabInstances.refreshAll(gl, scene, (uri) => this.source.loadPrefab(uri))`.
5. It initializes the physics world by calling `ScenePhysics.start(scene)` and storing the result in `this.physics`.
6. It starts the game sound system using `GameSound.start(scene, this.source.sound())`.
7. The fully prepared `scene` is returned.

### Activating a Scene
1. `activate(_name, scene)` is called, which releases the scene hold via `this.hold.release()`.
2. It then displays the scene in the viewport using `this.source.show(scene, this.physics)`.

### Handling Load Failure
1. `failed(name, error)` is called upon load failure, logging the error to the console.
2. It releases the scene hold using `this.hold.thaw()`.

## Changing it
### Modifying Scene Loading Dependencies
1. Update the logic inside `prepare(name)` to use a different scene loading mechanism instead of `SceneManager.loadScene`.
2. Ensure that the new loading mechanism provides the necessary `gl` context and `JsonSerializedData`.
3. Verify that `PrefabInstances.refreshAll` still receives the correct `gl` context and the resulting `scene`.
4. If the new loader changes the return type, update the type signature of `prepare`.

## Contracts & pitfalls
- The `source` object must provide a valid `WebGL2RenderingContext` (`gl`) for all loading operations.
- `prepare` assumes that `scenes.find((s) => s.name === name)!` will always find a scene; failure to do so will throw a runtime error.
- `activate` relies on `this.physics` being successfully initialized in `prepare` before `this.source.show` is called.
- `failed` calls `this.hold.thaw()`, which is the designated cleanup path for load failures.

## Configuration
No configuration.
