# Editor Component (`src/editor/editor.ts`)

The `Editor` component serves as the central orchestration hub for the Omega editor, managing scene lifecycle, asset loading, tool integration, and the transition between editor and game runtimes.

## Look here to
- change how scenes or prefabs are initially loaded or initialized
- update the save/load flow for scene assets and thumbnails
- debug scene loading timeouts or watchdog behavior
- modify how tools (gizmos, terrain brushes, pickers) are registered or toggled
- understand the transition logic between the editor environment and game simulation (Play/Stop mode)

## Not here
- Actual scene rendering and canvas management: performed by the `Canvas` component ([canvas](/editor/viewport/canvas/canvas.md)).
- Specific UI window logic: individual window implementation lives in [window](/editor/shell/window/window.md) or specific workspace components.
- State management for undo/redo history: handled by [scene-history.service](/editor/scene/history/scene-history.service.md).

## How it works

### Loading a Scene
1. The component initializes via `ngAfterViewInit`, reading `project` and `scene` IDs from the route.
2. The `SceneLoadWatchdog` starts.
3. `EditorService.reloadEngineRuntime()` prepares the engine.
4. `AssetService` fetches the scene JSON.
5. `SceneManager.loadScene()` parses the data and returns a `Scene` object.
6. The scene is injected into the editor shell, and behaviors (`Grid`, `Gizmos`, `EntityPicker`) are attached.
7. Post-load tasks like view restoration and prefab link synchronization are executed via `afterSceneLoaded`.

### Playing and Stopping the Scene
1. `onScenePlay` clones the current scene as a snapshot (`sceneState`) and initializes `PhysicsWorld`.
2. It transitions to "game" view mode, enabling game-specific sound, input, and quality profiles.
3. The editor enters the simulation loop until `onSceneStop` is triggered.
4. `onSceneStop` destroys the current simulation, reloads the original `sceneState` snapshot to restore the edit-time state, and resets the view mode.

## Changing it
### Adding a new viewport behavior
1. Add the class reference in `editor.ts`.
2. Instantiate it inside `createEditorBehaviours()` and call its `destroy()` method in `ngOnDestroy`.
3. If it requires scene context, call `addEditorBehaviours()` or register it in `onUpdateFrame`/`onRenderFrame` as appropriate.

### Extending the save flow
1. Modify `readSceneToSave()` if extra serialized state is needed for assets.
2. Ensure the new state is included in the `JSON.stringify()` call within `saveSceneToApi()`.
3. If saving involves thumbnail updates, trigger `saveThumbnail()` after the asset API call succeeds.

## Contracts & pitfalls
- `playing` state: Modifications to scene entities made during "Play" are discarded upon "Stop". Only changes made in "Edit" mode are saved.
- `WebGL2RenderingContext`: The `gl` context is managed by `Canvas` and released in `ngOnDestroy` via `Resources.releaseContext(this.gl)`. Do not attempt to use `this.gl` after component destruction.
- `toolHasMouse`: When `terrainEditBehaviour` or similar tools claim the mouse, global interaction (picking/gizmos) is suppressed. Check `toolHasMouse` before triggering custom UI interaction.
- `thumbnailWaiters`: This queue is used to capture frames for project previews. If a task adds a waiter, it *must* be resolved, or it will leak and block future thumbnail captures.

## Configuration
No configuration.
