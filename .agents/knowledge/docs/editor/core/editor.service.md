# EditorService (`src/editor/core/editor.service.ts`)

This service manages the core state, rendering context, and interaction logic for the editor environment, handling scene lifecycle, camera control, and engine integration.

## Look here to
- How do I change the camera's movement speed or rotation damping in the editor?
- Where do I hook into the process of loading a new scene into the editor?
- How can I force a reload of the game engine runtime using the latest project scripts?
- What controls the transition between 2D orthographic view and 3D fly mode?
- How is the camera positioned when a scene is opened without a saved view?
- Where is the logic to switch the editor's view mode between "scene" and "game"?

## Not here
- The specific definition of a `Scene` object: [editor/scene/entities/entity-tree.md].
- The logic for saving editor state: [editor/core/editor-settings.md].
- The implementation of the game engine itself: [omega-game-engine].
- The specific state definitions for terrain or shape editing: [editor/terrain/tools/terrain-edit.behaviour.md], [editor/sprites/shape-edit-state.md].

## How it works
### Initialization and Setup
1. `constructor()`: Registers core engine dependencies via `DependencyManager`. Registers `EditorResourceLoader`. Initializes the editor camera via `initializeEditorCamera()`. Subscribes to `editorSettings.onSettingsChanged` to apply viewport and quality settings. Sets up an `effect` to automatically switch to 2D view if the project is 2D. Subscribes to `onRenderingContextCreated` to handle GL context availability.

### Scene Loading
1. `loadScene(scene)`: Sets `this.currentScene` to the provided `scene`. Calls `this.gameEngine?.loadScene(scene)`. Emits `onSceneLoaded`.

### Frame Preparation and View Switching
1. `prepareFrame()`: Checks `this.viewMode()`. If "game", it attempts to create a `GameView` camera from the scene objects. It updates `gameCameraMissing` signal and sets the main camera to the determined camera (`this._camera` or the `game` camera). It enables/disables the UI rendering pipeline based on `this.viewMode()`. Finally, it calls `GameCamera.fit()` to adjust the view to the canvas size.

### Camera Manipulation Flow
1. `focusEntity(entity)`: If an entity is provided, it calculates the target position and radius using `CameraFocus.radius()`. If in 2D mode, it uses `this.view2D.framePoint()`; otherwise, it calculates the target position using `CameraFocus.position()`. If in orbit mode, it sets the pivot on the camera's behaviour. Finally, it calls `slideCamera()` to animate the camera movement.
2. `focusPoint(point)`: If a world point is provided, it checks for 2D mode. If 2D, it uses `this.view2D.framePoint()`. Otherwise, it calculates the required distance and uses `CameraFocus.pointDistance()`. If in orbit mode, it sets the pivot. Finally, it calls `slideCamera()` to animate the movement.
3. `slideCamera(to)`: Cancels any existing animation frame (`this.focusFrame`). It uses `requestAnimationFrame` to interpolate the camera's world position from its current state (`from`) to the target (`to`) over 250ms using a cubic easing function (`k = 1 - Math.pow(1 - t, 3)`).

### Engine Runtime Reloading
1. `reloadEngineRuntime()`: Checks if a project exists. If so, it destroys the existing `this._gameEngine`. It uses `codeService.findBundleAssetId()` to locate the compiled scripts for the project. It attempts to build missing packages via `scriptBuild.buildMissing()`. If an asset ID is found, it fetches the script bundle from the backend using `fetch`, including the JWT from `authService`. It creates a Blob URL and dynamically imports the module. It verifies the imported module exports a `Game` class that extends `Engine`. If successful, it instantiates the engine, registers dependencies, and updates `this._gameEngine`.

## Changing it
### Adjusting Camera Movement Dynamics
1. Modify the `moveSpeed`, `boostMultiplier`, `rotationSpeed`, `scrollSpeed`, `moveDampening`, or `rotationDampening` values passed into `applyViewportCamera(c)` when setting up the editor camera.
2. If you need to change how these values are persisted, modify the logic within the `editorSettings.onSettingsChanged` subscription in the `constructor()`.

### Implementing a Custom Scene Loading Hook
1. If you need to execute logic immediately after a scene is loaded but before any other editor systems react, subscribe to `onSceneLoaded` in the component that uses `EditorService`.
2. If you need to intercept the scene before it's fully loaded, you must modify the calling code that invokes `loadScene(scene)`.

### Changing the Engine Script Fetching Logic
1. To change how the script bundle is located, modify the logic inside `reloadEngineRuntime()` that calls `codeService.findBundleAssetId(project.id)`.
2. If you need to change the authentication mechanism for fetching scripts, update the `Authorization` header construction within the `fetch` call in `reloadEngineRuntime()`, potentially using `authService.getToken()`.

## Contracts & pitfalls
- The `EditorService` relies on `EditorStateService` to provide `activeProject()` when calling `reloadEngineRuntime()`. If this service is unavailable, `reloadEngineRuntime` will fail gracefully but return `null`.
- `reloadEngineRuntime` assumes the fetched JavaScript bundle exports a class named `Game` that extends `Engine`. Failure to meet this contract results in an error log and `null` return.
- When using `focusEntity` or `focusPoint`, the camera animation duration is hardcoded to 250ms within `slideCamera()`.
- The `view2D.adaptView()` method in `placeCamera` must be called if `adapt2D` is true to correctly transform 3D coordinates for 2D rendering.

## Configuration
No configuration.
