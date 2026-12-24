# EditorService (`src/editor/core/editor.service.ts`)

This service manages the core state, rendering context, and interaction logic for the editor environment, handling scene loading, camera manipulation, and engine lifecycle.

## Look here to
- How to switch the editor between 3D and 2D orthographic view mode?
- Where to find the method to load a new scene into the editor?
- How to trigger a reload of the entire game engine runtime from project scripts?
- What controls the camera's movement speed and rotation damping in the editor?
- How to programmatically focus the camera on a specific entity or world point?
- Where are the events emitted when the editor state changes (e.g., scene updated, save requested)?

## Not here
- The definition of the `Engine` class itself: found in `omega-game-engine`.
- The logic for saving editor settings: managed by `editor/core/editor-settings.ts`.
- The specific implementation of entity naming: handled by `editor/scene/entities/entity-tree.ts`.
- The logic for rendering a single frame: handled by the underlying `omega-game-engine`.

## How it works
### Initializing the Editor
1. `constructor`: `DependencyManager` registers core engine dependencies. `EditorResourceLoader` registers itself. `initializeEditorCamera` sets up the default camera. Subscriptions are set up for `editorSettings.onSettingsChanged` to apply viewport and quality changes.
2. `effect`: Checks `projectSettings.ready()` and `projectSettings.is2D()` to automatically set the viewport to 2D if the project is 2D.
3. `onRenderingContextCreated.subscribe`: Calls `onGlContextCreated` when the WebGL2RenderingContext is ready.

### Loading a Scene
1. `loadScene(scene)`: Sets `currentScene` to the provided `scene`. Calls `gameEngine?.loadScene(scene)`. Emits `onSceneLoaded`.

### Camera Control Flow
1. `setViewport2D(on, persist)`: If the view mode changes, it cancels the current frame animation. If `on` is true, `view2D.enter()` is called; otherwise, `view2D.exit()` is called. The camera's `drawSkybox` and `background` properties are set based on the 2D state. If `persist` is true, `editorSettings.settings.viewport.is2D` is updated and saved.
2. `prepareFrame()`: Checks `viewMode`. If "game", it attempts to create a `GameView` camera from the scene objects. It updates `gameCameraMissing` and sets the determined camera as `Camera.mainCamera`. It also enables/disables UI rendering based on `viewMode`.
3. `placeCamera(position, forward, adapt2D)`: Cancels the current focus animation. Sets the camera's world position and looks at the target point. If `adapt2D` is true, `view2D.adaptView` modifies the position/forward vectors before applying them.

### Reloading Engine Runtime
1. `reloadEngineRuntime()`: Checks for an active project. If an engine exists, it is destroyed. It calls `codeService.findBundleAssetId` and attempts to build missing scripts via `scriptBuild.buildMissing`. If an asset ID is found, it fetches the JavaScript bundle from the backend using `fetch` with the JWT token. The response is converted to a Blob URL, imported dynamically, and the resulting `gameModule.Game` is instantiated as the new `Engine`, which replaces `_gameEngine`.

## Changing it
### Changing the default camera setup
1. Modify `initializeEditorCamera()`: Adjust initial `fieldOfView`, `transform.translate`, or `transform.rotate` values to change the default starting view.
2. Ensure `EditorCameraBehaviour` is correctly initialized if custom behaviors are needed.

### Modifying 2D View behavior
1. Change `EditorService.BACKGROUND_2D`: Update the static array `[0.19, 0.19, 0.2, 1]` to change the background color when in 2D mode.
2. Adjust `setViewport2D`: Modify the logic within this method if the persistence behavior (local vs. saved) needs to change.

### Altering Engine Script Loading
1. Modify `reloadEngineRuntime()`: Change the endpoint URL construction or the authentication mechanism used in the `fetch` call if the backend API structure changes.
2. Update error handling: Adjust the `try...catch` blocks to handle specific exceptions thrown by `codeService` or `scriptBuild` differently.

## Contracts & pitfalls
- `_gameEngine` lifecycle: Must be explicitly destroyed via `_gameEngine.destroy()` before a new one is created in `reloadEngineRuntime()`.
- Camera Focus: `focusEntity` relies on `CameraFocus.radius` and `CameraFocus.position` to correctly calculate framing distance; changes here affect how entities are centered.
- 2D View State: If `setViewport2D` is called with `persist=false`, the change is local to the session and will not be saved by `editorSettings.saveSettings()`.
- Engine Script Contract: `reloadEngineRuntime` strictly requires the imported module to export a `Game` class that extends `Engine` and has a `registerDependencies` method.

## Configuration
No configuration.
