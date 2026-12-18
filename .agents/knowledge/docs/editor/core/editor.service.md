# EditorService (`src/editor/core/editor.service.ts`)

This service manages the core state, rendering context, and interaction logic for the editor environment, handling scene lifecycle, camera control, and engine integration.

## Look here to
- How do I change the default camera position or field of view when the editor starts?
- Where do I modify the logic for switching between 3D and 2D viewport modes?
- How is the game engine runtime reloaded when project scripts change?
- What controls the camera's movement speed or rotation damping in the editor?
- How can I trigger a camera focus on a specific entity or world point?
- Where is the logic to apply saved camera settings from the editor configuration?

## Not here
- The specific implementation of scene loading or entity manipulation is handled by the scene object itself.
- The definition of camera behaviors (like `EditorCameraBehaviour`) is in [editor/viewport/scene-editor/editor-camera-behaviour.ts](/editor/viewport/scene-editor/editor-camera-behaviour.md).
- The structure of the editor settings object is defined in [editor/core/editor-settings.ts](/editor/core/editor-settings.md).
- The actual rendering loop setup is managed via event emitters like `onRenderingContextCreated`.

## How it works
### Initialization and Setup
1. The constructor runs: `DependencyManager().registerDependencies()` is called to register core engine classes.
2. `EditorResourceLoader.register()` is called to enable asset loading.
3. `initializeEditorCamera()` is called to create and configure the default editor camera.
4. Subscriptions are established: `editorSettings.onSettingsChanged` triggers `applyViewportCamera` and `applyPreviewQuality`, and `onRenderingContextCreated` triggers `onGlContextCreated`.

### Loading a Scene
1. `loadScene(scene)` is called, setting `currentScene`.
2. `gameEngine?.loadScene(scene)` is executed.
3. `onSceneLoaded.emit(scene)` signals the successful load.

### Preparing a Frame
1. `prepareFrame()` is called before rendering.
2. It checks `viewMode()`: if "game", it attempts to create a `GameView` instance using `GameView.camera()`.
3. If a `game` camera is found, it replaces the default editor camera; otherwise, `gameCameraMissing` is set.
4. `Camera.setMainCamera(camera)` ensures the correct camera is active.
5. `GameCamera.fit()` adjusts the camera to fit the canvas dimensions.

### Reloading Engine Runtime
1. `reloadEngineRuntime()` is called.
2. It checks for an active project via `editorStateService.activeProject()`.
3. If an engine exists, `_gameEngine.destroy()` is called.
4. It attempts to find the `bundleAssetId` using `codeService.findBundleAssetId()` and falls back to `scriptBuild.buildMissing()`.
5. The script bundle is fetched from the backend using `fetch` with the JWT token from `authService.getToken()`.
6. The response text is converted to a Blob and loaded via `URL.createObjectURL()`.
7. `import(/* @vite-ignore */ moduleUrl)` loads the compiled scripts.
8. If successful, a new `Game` instance is created, validated against `Engine`, registered, and assigned to `_gameEngine`.

## Changing it
### Modifying Editor Camera Defaults
1. Modify the hardcoded values in `initializeEditorCamera()` for `fieldOfView`, `transform.translate`, and `transform.rotate`.
2. If the default camera needs to be configurable, update the logic in the constructor to read initial values from `editorSettings`.

### Implementing a New Camera Focus Behavior
1. Add a new public method, e.g., `focusOnCustomPoint(point: vec3)`.
2. Inside the new method, call `this.slideCamera(targetPosition)` after calculating the target position using logic from `CameraFocus` or `EditorViews`.
3. Ensure the method respects the `view2D.active` state, potentially calling `this.view2D.framePoint()`.

### Changing how the Game View is calculated
1. Modify the conditional logic inside `prepareFrame()` where `GameView.camera()` is called.
2. Adjust the arguments passed to `GameView.camera()` if the required inputs (like `scene.objects` or `scene.isRunning`) need different handling.

## Contracts & pitfalls
- The `_gameEngine` instance must be explicitly destroyed via `_gameEngine.destroy()` before a new runtime is loaded to prevent memory leaks.
- `reloadEngineRuntime()` relies on `authService.getToken()` being present and valid to fetch scripts from the backend.
- `onCanvasRequestResize` relies on `CanvasViewport.rendererWidth` and `CanvasViewport.rendererHeight` being correctly populated by the rendering system.
- `applyViewportCamera` assumes that `CameraFlyBehaviour` exists on the camera instance; if it's missing, camera controls will not update.
- `focusEntity` and `focusPoint` rely on `CameraFocus.radius` and `CameraFocus.pointDistance` returning sensible values based on the current scene state.

## Configuration
No configuration.
