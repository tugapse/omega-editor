# Editor (`src/editor/editor.ts`)

This file is the main orchestrator component for the entire editor application, managing UI state, scene loading, rendering lifecycle, and user interaction across all editor tools.

## Look here to
- How to initiate loading a scene or prefab from a project ID and scene ID in the route?
- Where is the logic for saving the current scene state to the API or local storage?
- How to handle user input like dragging assets onto the viewport or double-clicking?
- What must be done when the editor component is destroyed to clean up WebGL and subscriptions?
- How does the editor manage the transition between 'scene' view and 'game' view?

## Not here
- The specific logic for rendering a single frame is handled by the canvas component ([editor/viewport/canvas/canvas.md]).
- The definition of a Scene or SceneEntity is found in `omega-game-engine` types.
- The logic for asset discovery and file system interaction is in the asset services ([app/api/services/asset.service.md]).
- The specific UI components like the TopBar or WindowDock are defined in their respective modules ([editor/shell/top-bar/top-bar.md], [editor/shell/window-dock/window-dock.md]).

## How it works
### Initializing Editor State
1. The `Editor` constructor subscribes to various internal editor service events (`subscribeEvents`).
2. An `effect` monitors `editorState.centralView()`: if the view changes away from "canvas" (e.g., to "code"), it checks if the scene was parked (`this.wasParked`) and requests a script reload if necessary.
3. A second `effect` ensures `editorGridBehaviour.plane` is set to "xy" or "xz" based on `editorService.viewport2D()`.

### Loading a Scene from Route
1. `ngAfterViewInit` reads `project` and `scene` IDs from the `ActivatedRoute`.
2. If IDs exist, `editorState.setActiveProject` is called, and `SceneLoadWatchdog` is armed.
3. `editorService.reloadEngineRuntime()` is called. On success, `handleEngineReloaded` proceeds.
4. `handleEngineReloaded` fetches the scene content via `assetService.getTextAssetContent`.
5. If the content is a prefab, `openPrefabMode` is called; otherwise, `SceneManager.loadScene` is called.
6. Upon successful scene load, `loadWatchdog` is disarmed, `sceneHistory` is cleared, and `afterSceneLoaded` is called to restore the view and refresh prefab links.

### Saving a Scene to API
1. `saveSceneToApi` is triggered (e.g., via Ctrl+S).
2. If in prefab mode, `savePrefab` is called instead.
3. `readSceneToSave` is called, which first calls `prefabLinks.storeOverrides` and attempts to save material changes via `materialFiles.saveChanged`.
4. The scene data is wrapped with the current editor view state (`editorView`) and stored in `EditorViews.store`.
5. `assetService.saveSceneAsset` is called to persist the data to the backend.

### Handling Asset Drop on Viewport
1. `onViewportDrop` determines the asset type dropped.
2. If it's a shader graph, `dropShaderGraph` uses `SceneRaycast.scene` to find a target entity, retrieves compiled data via `shaderGraphFiles.compiledOf`, and applies the shader using `applyShaderGraph`, recording the action in `sceneHistory`.
3. If it's a material, `meshEntityAt` finds the target entity, and `applyMaterialAsset` applies the material, also recording the action in `sceneHistory`.

### Game Playback Flow
1. `onScenePlay` is triggered, setting `playing = true`.
2. `editorService.setViewMode("game")` is called, and `ScenePhysics.start` initializes the physics world.
3. `hostGameScenes` sets up `PlaySceneHost` to allow game scripts to change scenes while playing.
4. `GameSound.start` and `GameQuality.start` initialize audio and rendering based on project settings.
5. `onSceneStop` transitions out of play mode, saves the current state to `sceneState`, and reloads the scene from this state.

## Changing it
### Modifying Scene Loading Timeout
1. Change the constant `SCENE_LOAD_TIMEOUT_MS` at the top of the file.
2. If the timeout logic needs adjustment, modify `onLoadTimeout` to change how `loadSlow` is set or how `showLoadError` is called.

### Changing Asset Drop Behavior for Materials
1. Modify `meshEntityAt` to change how the raycast is performed or how the entity is validated.
2. Update `dropMaterial` to change the logic inside the `try` block, potentially changing which services are called or how `sceneHistory.record` is structured.

### Implementing a New Editor Behavior
1. Create a new behavior class (e.g., `NewToolBehaviour`) and instantiate it in `createEditorBehaviours`.
2. Implement `NewToolBehaviour`'s lifecycle methods (e.g., `updateEditor`, `destroy`).
3. Update `onUpdateFrame` to call `newToolBehaviour?.updateEditor(ellapsed)` if the tool is active.
4. Update `onCanvasResize` if the new behavior requires canvas dimensions.

## Contracts & pitfalls
- The component relies heavily on `editorService.viewMode()` to determine if it is in "scene" view, which dictates whether gizmos or tools are active (`outOfSceneView`).
- When saving, the component must ensure `this.playing` is false, otherwise, `saveSceneToApi` warns the user and exits.
- `onSceneStop` relies on `this.sceneState` being correctly populated during `onScenePlay` to successfully reload the scene state.
- `onBeforeUnload` relies on `editorService.currentView()` being accurate to correctly save the view state via `EditorViews.store`.
- The `mouseRay` function assumes the canvas element is available and correctly sized via `this.gl?.canvas`.

## Configuration
No configuration.
