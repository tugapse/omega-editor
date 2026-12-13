# Editor Component (`src/editor/editor.ts`)

This component manages the entire editor interface, handling scene loading, asset placement, real-time rendering, and state persistence for both scenes and prefabs.

## Look here to
- How to initiate loading a scene or prefab from a project ID and scene ID.
- Where to hook into the rendering loop to capture canvas thumbnails for saving.
- How to handle user interaction like drag-and-drop asset placement onto the viewport.
- What logic controls switching between the editor view and the "game" view.
- How to programmatically save the current scene or prefab state to the API.
- Where to implement custom editor behaviors like grid drawing or gizmo interaction.

## Not here
- The definition of the core `Scene` or `SceneEntity` objects: found in `omega-game-engine`.
- The logic for asset retrieval from the backend: handled by `AssetService` ([app/api/services/asset.service.md]).
- The logic for managing project metadata: handled by `ProjectService` ([app/api/services/project.service.md]).
- The specific UI components like `TopBar` or `AssetExplorerWindow`: these are imported components.

## How it works
### Initializing the Editor
1. The component initializes by subscribing to various events from `SceneTreeService` and `EditorService`.
2. In `ngOnInit`, the loading service is shown, and a global keydown listener for saving is attached.
3. In `ngAfterViewInit`, it checks route parameters for `projectId` and `sceneId`.
4. If parameters exist, it sets the active project via `EditorStateService` and arms the `SceneLoadWatchdog`.
5. It calls `EditorService.reloadEngineRuntime()`.
6. Upon engine reload, `handleEngineReloaded` is called, which fetches scene content via `AssetService.getTextAssetContent`.
7. If the data is prefab data, `openPrefabMode` is called; otherwise, `SceneManager.loadScene` is used.
8. If loading succeeds, `SceneManager.loadScene` resolves, triggering `afterSceneLoaded` to restore view and refresh prefab links, and finally calling `onSceneLoaded`.

### Loading a Scene
1. The component fetches JSON content for the scene.
2. It parses the JSON into `JsonSerializedData`.
3. If it's not prefab data, it calls `SceneManager.loadScene(this.gl, sceneData)`.
4. On success, `onSceneLoaded` is called, which sets up the scene, adds editor behaviors, and hides the loading indicator.
5. The load watchdog is disarmed.

### Scene Playback Flow
1. When `EditorService.onScenePlay` fires, `onScenePlay` is executed.
2. It saves the current view mode (`viewBeforePlay`).
3. It calls `startPhysics` if the scene contains physics-enabled entities.
4. It calls `scene.initialize()` and sets `scene.isRunning = true`.
5. When `EditorService.onScenePause` fires, `onScenePause` sets `scene.isRunning = false` and pauses the physics world.
6. When `EditorService.onSceneStop` fires, `onSceneStop` saves the current state to `sceneState`, destroys the scene, and attempts to reload the scene from `sceneState`.

### Saving a Scene
1. `saveSceneToApi` is triggered by the Ctrl+S key listener.
2. If not in prefab mode, it retrieves the scene object.
3. It calls `PrefabLinkService.storeOverrides` to capture instance changes.
4. It serializes the scene, capturing the current editor view using `EditorService.currentView()`.
5. It sends the data to `AssetService.saveSceneAsset`.

### Saving a Prefab
1. `savePrefab` is triggered when in prefab mode.
2. It generates the current prefab data using `currentPrefabData`.
3. It calls `AssetService.updateRawAssetContent` to overwrite the prefab asset.

## Changing it
### Modifying Scene Loading Logic
1. Adjust the logic within `handleEngineReloaded` to handle new data formats or validation steps before calling `SceneManager.loadScene`.
2. If changing how prefab data is identified, update the check using `isPrefabData(sceneData)` in `handleEngineReloaded`.
3. If the scene loading timeout needs adjustment, modify `SCENE_LOAD_TIMEOUT_MS` constant.

### Implementing a New Editor Behavior
1. Create a new class implementing editor logic (e.g., `NewBehavior`).
2. Instantiate it in `createEditorBehaviours()`: `this.newBehavior = new NewBehavior(this.gl, this.editorService);`.
3. Add it to the scene in `addEditorBehaviours()`: `this.newBehavior.parent = this.scene;`.
4. Update `updateEditorSettings` if the new behavior requires configuration from `EditorSettings`.

### Changing View Restoration Behavior
1. Modify `restoreView` to use a different view retrieval mechanism instead of `readStoredView(sceneId)` or `readStoredView(prefabId)`.
2. Ensure that if a view is not found, the fallback logic (the recursive `frame` function) is adjusted or removed.

## Contracts & pitfalls
- The component relies heavily on `EditorService` to manage the current view mode (`inGameView`) and camera state; changes to `EditorService`'s view logic will break this component.
- When saving, the component assumes `visibility.withSavedVisibility` correctly captures the state needed for persistence.
- The `SceneLoadWatchdog` enforces a hard timeout (`SCENE_LOAD_TIMEOUT_MS`); if loading takes longer, the user is presented with a timeout error.
- When exiting prefab mode, the component relies on `sessionStorage` (`omega.lastScene.${projectId}`) for navigation fallback.
- The `onRenderFrame` logic assumes that if `inGameView` is true, editor overlays should not be drawn.

## Configuration
No configuration.
