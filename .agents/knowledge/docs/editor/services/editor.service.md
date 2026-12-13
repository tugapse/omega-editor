# EditorService (`src/editor/services/editor.service.ts`)

This service manages the core state, lifecycle, and interaction points for the editor environment, including the game engine instance, camera controls, and scene loading/rendering pipeline.

## Look here to
- How do I trigger a scene to start playing or pause?
- Where is the logic to switch between 3D and 2D editor camera views?
- How is the editor camera initialized with default settings?
- How do I load a scene object into the editor's active state?
- What is the flow for reloading the entire engine runtime based on project assets?
- How can I programmatically focus the camera on a specific entity or point?

## Not here
- The definition of the `Engine` class or its methods: `omega-game-engine`.
- The specific implementation of camera behaviors: `EditorCameraBehaviour` ([../behaviours/scene-editor/editor-camera-behaviour.md](../behaviours/scene-editor/editor-camera-behaviour.md)).
- The structure of the scene data itself: `Scene` type.
- The logic for asset compilation or code editing: `AssetCodeService` ([../code-editor/asset-code.service.md](../code-editor/asset-code.service.md)).

## How it works
### Engine Initialization
1. `constructor()`: `DependencyManager` registers core engine classes. `EditorResourceLoader` registers itself. `initializeEditorCamera()` is called to set up the initial camera. The service subscribes to `EditorSettingsService` changes to apply viewport and quality settings.
### Scene Loading
1. `loadScene(scene: Scene)`: Sets `currentScene` to the provided `scene`. Calls `gameEngine?.loadScene(scene)`. Emits `onSceneLoaded`.
### Frame Preparation
1. `prepareFrame()`: Determines the active camera: if `viewMode()` is "game" and a scene exists, it attempts to create a `gameViewCamera`. Otherwise, it uses `_camera`. Sets `Camera.mainCamera` to the determined camera. Adjusts the camera's aspect ratio based on `CanvasViewport` dimensions if they are valid.
### Camera Focusing
1. `focusEntity(entity: SceneEntity | null | undefined)`: If `view2D.active` is true, calls `view2D.framePoint` for 2D centering. Otherwise, calls `focusPosition` to calculate a 3D focus point and then executes `slideCamera`.
2. `focusPoint(point: vec3)`: If `view2D.active` is true, calls `view2D.framePoint` for 2D centering. Otherwise, calculates a distance based on `focusPointDistance` and executes `slideCamera`.
3. `slideCamera(to: vec3)`: Uses `requestAnimationFrame` to smoothly interpolate (`vec3.lerp`) the camera's world position from its current location to the target `to` over 250ms.
### View Switching
1. `setViewport2D(on: boolean, persist = true)`: Checks if the state is already set. If changing, cancels any active focus animation (`cancelAnimationFrame(this.focusFrame)`). Calls `view2D.enter()` or `view2D.exit()`. Updates the internal `viewport2D` signal. If `persist` is true, updates `EditorSettingsService` and saves settings.
### Engine Runtime Reload
1. `reloadEngineRuntime()`: Checks for an active project ID via `editorStateService.activeProject()`. If found, it destroys the existing `_gameEngine`. It calls `codeService.findBundleAssetId(project.id)` to get the asset ID. It fetches the JavaScript bundle from the API using the JWT token. It creates a Blob URL and dynamically imports the module. If successful, it instantiates `gameModule.Game()`, verifies it extends `Engine`, registers dependencies, and sets it as `_gameEngine`.

## Changing it
### Modifying Camera Focus Duration
1. Locate `slideCamera(to: vec3)` in `src/editor/services/editor.service.ts`.
2. Change the duration constant from `250` to the desired time in milliseconds.
3. No other files need modification as this is an internal animation timing control.
### Changing Default Editor Camera Position
1. Locate `initializeEditorCamera()` in `src/editor/services/editor.service.ts`.
2. Modify the hardcoded translation and rotation values applied to `this._camera.transform`.
3. No other files need modification.
### Changing Viewport 2D Persistence Logic
1. Locate `setViewport2D(on: boolean, persist = true)` in `src/editor/services/editor.service.ts`.
2. Adjust the condition or logic within the `if (!persist) return;` block to change when settings are saved to `EditorSettingsService`.
3. Ensure `EditorSettingsService` ([../editor/services/editor-state.service.md](../editor/services/editor-state.service.md)) is correctly handling the save operation.

## Contracts & pitfalls
- The `_gameEngine` instance must be destroyed via `this._gameEngine.destroy()` before attempting to reload the runtime to prevent resource leaks.
- When calling `focusEntity` or `focusPoint`, the input `entity` or `point` must be valid for the camera to move; otherwise, the function returns immediately.
- The `reloadEngineRuntime` relies on `codeService.findBundleAssetId` succeeding and the resulting fetch response being valid JSON/JS.
- The `view2D.active` state dictates whether `focusEntity` uses 2D projection logic or 3D projection logic.
- `Camera.mainCamera` must be set correctly in `prepareFrame` for rendering systems to function.

## Configuration
No configuration.
