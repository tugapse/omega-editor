# Editor (`src/editor/editor.ts`)

This component orchestrates the entire editor UI, managing scene loading, rendering, interaction logic, and state persistence for the editor application.

## Look here to
- How to initiate scene loading or open a prefab instance from the route parameters?
- Where is the logic for handling scene loading timeouts and displaying load errors?
- How does the editor save the current scene state to the API or local storage?
- What must be done to restore the camera view after loading a scene or returning from code editing?
- How are editor behaviors (like Grid, Gizmos) initialized and updated based on settings?
- Where is the logic for handling asset drag-and-drop placement onto the viewport?

## Not here
- The definition of the core `Scene` or `SceneEntity` objects: defined in `omega-game-engine`.
- The logic for saving individual material files: handled by `editor/materials/material-files.service.md`.
- The specific UI components like `TopBar` or `WorkspaceComponent`: defined in their respective components.
- The logic for asset file discovery and metadata: handled by `editor/assets/explorer/assets-explorer.service.md`.

## How it works
### Initializing Editor State
1. The component initializes, setting `playOnOpen` and `isFullScreen` based on `app/routing/play-on-open.md`.
2. An `effect` monitors `editor/core/editor-state.service.md` to trigger a script reload if the central view changes away from "canvas" and back, provided script builds have changed.
3. An `effect` monitors `editor/core/editor.service.md` to set the `plane` property on `editor/viewport/scene-editor/grid-behaviour.ts` based on the 2D viewport setting.

### Loading a Scene from Route
1. `ngAfterViewInit` checks route parameters for `project` and `scene` IDs.
2. If present, `editor/core/editor-state.service.md` is updated with the active project/scene.
3. `editor/core/scene-load-watchdog.ts` is armed.
4. `editor/core/editor.service.md.reloadEngineRuntime()` is called.
5. Upon successful reload, `handleEngineReloaded` fetches the scene content via `app/api/services/asset.service.md`.
6. If the data is a prefab, `openPrefabMode` is called; otherwise, `SceneManager.loadScene` is used.
7. On successful scene load, `editor/core/scene-load-watchdog.ts` is disarmed, and `afterSceneLoaded` is called to restore the view and refresh prefab links.

### Saving the Scene
1. `saveSceneToApi` is triggered (e.g., via Ctrl+S).
2. If in prefab mode, `savePrefab` is called instead.
3. `readSceneToSave` is called to ensure prefab overrides and material changes are captured.
4. The scene data is serialized, and the current editor view is stored using `editor/viewport/camera/editor-views.ts`.
5. `app/api/services/asset.service.md.saveSceneAsset` is called to persist the data.

### Entering Game Mode (Play)
1. `onScenePlay` is called when the editor service emits `onScenePlay`.
2. The editor view mode is switched to "game" via `editor/core/editor.service.md`.
3. `editor/runtime/scene-physics.ts.start` is called to initialize physics.
4. `hostGameScenes` sets up `PlaySceneHost` to allow game scripts to change scenes while playing.
5. `editor/runtime/game-quality.ts` or `editor/runtime/game-input.ts` starts the game loop.

### Exiting Game Mode (Stop)
1. `onSceneStop` is called when the game stops.
2. The game loop is terminated, and the editor view mode is restored to the state before playing.
3. The current scene state is snapshotted using `SceneManager.creatSceneSnapshot`.
4. The editor attempts to reload the scene from this snapshot state.

## Changing it
### Modifying Scene Loading Timeout
1. Change the `SCENE_LOAD_TIMEOUT_MS` constant in `src/editor/editor.ts`.
2. Update the logic in `onLoadTimeout` if different error handling is required.
3. Ensure `SceneLoadWatchdog` is correctly armed and disarmed in `ngAfterViewInit` and `handleEngineReloaded`.

### Changing Prefab Saving Logic
1. Modify `savePrefab` to alter how `currentPrefabData` is calculated.
2. Ensure `editor/assets/explorer/prefab-link.service.md` is consulted if the prefab data structure changes.
3. Update the `assetService.updateRawAssetContent` call in `savePrefab` if the serialization format changes.

### Altering Asset Drop Behavior
1. Modify `onViewportDrop` to handle a new asset type (e.g., a new file extension).
2. Implement a new private method to handle the drop logic for the new asset type.
3. Update the check in `onViewportDrop` to recognize the new asset type and call the new handler.

## Contracts & pitfalls
- The component relies heavily on `editor/core/editor-state.service.md` to determine the active project and scene ID from the route.
- Scene loading must be wrapped in `try/catch` blocks, as JSON parsing or `SceneManager.loadScene` can fail, leading to `showLoadError`.
- When exiting prefab mode (`leavePrefabMode`), the navigation logic depends on `Editor.lastScene` from `src/editor/editor.ts` and `app/app-url.md`.
- The `onRenderFrame` logic assumes `this.gl` is available; check `onGlContextCreated` for initialization order.
- `onSceneStop` relies on `this.sceneState` being correctly populated during `onScenePlay` to successfully reload the scene state.

## Configuration
No configuration.
