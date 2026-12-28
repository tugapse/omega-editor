# EditorService (`src/editor/core/editor.service.ts`)

This service manages the core state, rendering context, and interaction logic for the editor environment, handling scene lifecycle, camera control, and engine integration.

## Look here to
- How do I trigger a scene load or request a canvas resize?
- Where is the logic for switching between 2D and 3D editor views?
- How is the editor's runtime engine reloaded with new project scripts?
- What controls the camera's movement speed and orbit behavior?
- How can I programmatically focus the camera on a specific entity or world point?

## Not here
- The specific definition of a `Scene` object: see [editor/scene/entities/entity-tree.md].
- The implementation details of camera behaviors: see [editor/viewport/scene-editor/editor-camera-behaviour.md].
- The structure of editor settings: see [editor/core/editor-settings.md].
- The logic for rendering a specific frame: see [editor/viewport/camera/game-view.md].

## How it works
### Initializing Editor State
1. `constructor()` runs: `DependencyManager` registers dependencies, `EditorResourceLoader` registers, and `initializeEditorCamera()` sets up the default camera.
2. Subscriptions are set up: `editorSettings.onSettingsChanged` triggers updates to viewport camera, preview quality, and 2D/Orbit mode based on settings.
3. An `effect` watches `projectSettings.ready()` to automatically switch to 2D view if the project is 2D.
4. `onRenderingContextCreated` subscribes to `onGlContextCreated` to capture the `WebGL2RenderingContext`.

### Loading a Scene
1. `loadScene(scene)` is called, setting `currentScene` and calling `gameEngine?.loadScene(scene)`.
2. `onSceneLoaded` is emitted with the loaded `scene`.

### Requesting Canvas Resize
1. `requestCanvasResize()` emits the current `CanvasViewport.rendererWidth` and `CanvasViewport.rendererHeight` via `onCanvasRequestResize`.

### Switching View Modes
1. `setViewport2D(on, persist)`: If `on` is true, `view2D.enter()` is called; otherwise, `view2D.exit()` is called. The camera's `drawSkybox` and `background` are adjusted accordingly.
2. `setViewportOrbit(on, persist)`: Calls `getBehaviour(EditorCameraBehaviour)?.setOrbitMode(on)` on the camera and updates the `viewportOrbit` signal.

### Preparing a Frame
1. `prepareFrame()` checks `viewMode()`:
    - If "game", it attempts to create a `GameView` instance using `GameView.camera()`. If successful, the game camera is used; otherwise, `gameCameraMissing` is set to true.
    - `Camera.setMainCamera()` is called with the determined camera.
    - `scene.renderPipeline.ui.enabled` is toggled based on `viewMode()`.
    - `GameCamera.fit()` is called to fit the camera to the viewport dimensions.

### Focusing the Camera
1. `focusEntity(entity)`: If 2D view is active, `slideCamera` is called with the 2D frame point. Otherwise, it calculates the target position using `CameraFocus.position()` and calls `slideCamera` or sets the orbit pivot if `viewportOrbit()` is true.
2. `focusPoint(point)`: If 2D view is active, `slideCamera` is called with the 2D frame point. Otherwise, it calculates the required distance and calls `slideCamera` or sets the orbit pivot if `viewportOrbit()` is true.
3. `slideCamera(to)`: Uses `requestAnimationFrame` to smoothly interpolate the camera's position from its current location to the target `to` vector over 250ms.

### Reloading Runtime Engine
1. `reloadEngineRuntime()`: Checks for an active project. If one exists, it destroys the current `_gameEngine`.
2. It attempts to find the `bundleAssetId` using `codeService.findBundleAssetId()` and falls back to `scriptBuild.buildMissing()`.
3. It fetches the JavaScript bundle from the backend using `fetch`, including the JWT token in the Authorization header.
4. The response text is converted to a Blob URL and dynamically imported using `import()`.
5. If the imported module has a `Game` class extending `Engine`, a new `Engine` instance is created, dependencies are registered, and `_gameEngine` is updated.

## Changing it
### Changing Camera Movement Speed
1. Modify the `moveSpeed`, `boostMultiplier`, `rotationSpeed`, etc., values passed to `applyViewportCamera(c)` when the settings change.
2. Ensure the `EditorSettingsService` correctly exposes these values in `ViewportCameraSettings`.

### Implementing a New Camera Focus Target
1. Add a new public method that accepts the target data (e.g., a point, an entity).
2. Inside the new method, determine if `view2D.active` is true.
3. If 2D, call `slideCamera(this.view2D.framePoint(target))`.
4. If 3D, calculate the target position/radius using `CameraFocus` utilities and call `slideCamera(to)` or set the orbit pivot.

### Modifying Engine Script Loading Logic
1. Change the logic within `reloadEngineRuntime()` to use a different API endpoint or authentication mechanism when calling `fetch`.
2. If changing the expected structure of the loaded script, update the checks for `gameModule.Game` or `engine instanceof Engine`.

## Contracts & pitfalls
- The service relies on `EditorStateService.activeProject()` returning a valid project object containing an `id` for runtime reloading.
- Camera focus methods (`focusEntity`, `focusPoint`) rely on the `EditorCameraBehaviour` being present on `this._camera` to correctly handle orbit pivoting.
- `slideCamera` uses a fixed 250ms duration; changing this requires adjusting the `t` calculation in the `step` function.
- The `reloadEngineRuntime` flow assumes the backend returns a valid JavaScript module exporting a class that extends `Engine`.
- `applyViewportCamera` requires the `EditorCameraBehaviour` to exist on the camera instance to correctly apply movement and rotation settings.

## Configuration
No configuration.
