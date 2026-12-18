# App Component (`src/app/app.ts`)

This file serves as the root component, managing the lifecycle of the application, integrating the Omega Game Engine, and handling scene loading and rendering setup.

## Look here to
- How do I hook into the application when a new scene is successfully loaded?
- Where is the logic to ensure the active scene is cleaned up when the component is destroyed?
- How is the main camera configured for editor use and aspect ratio?
- What triggers the initial test calculation when the application starts?

## Not here
- The definition of the `Scene` object itself: see the `omega-game-engine` types.
- The implementation details of scene loading events: see [editor/core/editor.service.md](/editor/core/editor.service.md).
- The structure of the application's HTML template: see `app.html`.

## How it works
### Initialization Flow
1. The `App` component is constructed, triggering `this.omegaCoreBridge.runTestCalculation()`.
2. The component subscribes to `this.editorService.onSceneLoaded` to listen for scene events.
3. Upon scene load, `onEditorLoadScene` is called, setting the `scene` property and calling `initializeScene(scene)`.
4. `initializeScene` calls `this.scene.initialize()` and then `setupCamera()`.
5. `setupCamera` configures `Camera.mainCamera` by setting `updateInEditor = true`, calling `update(0)`, and setting the aspect ratio using `CanvasViewport`.
6. After the view is initialized (`ngAfterViewInit`), `this.loadingService.hide()` is called.
7. When the component is destroyed (`ngOnDestroy`), `this.scene?.destroy()` is called to clean up the active scene.

### Loading Flow
1. The application waits for `this.editorService.onSceneLoaded` to emit a `Scene` object.
2. `onEditorLoadScene` receives the scene, stores it, and proceeds to initialize it via `initializeScene`.

## Changing it
### Modifying Camera Setup
1. Update `setupCamera` to change the camera configuration logic (e.g., changing `updateInEditor` or the update call).
2. Ensure `CanvasViewport` is available and correctly represents the desired dimensions for the aspect ratio calculation.

### Changing Scene Lifecycle Hooks
1. Modify `ngOnDestroy` to call a different cleanup method on the scene instance instead of `destroy()`.
2. Alter the subscription logic in the constructor to listen to a different event stream from `EditorService`.

## Contracts & pitfalls
- The `scene` property must be correctly assigned before `ngOnDestroy` is called, or `this.scene?.destroy()` will not execute cleanup.
- `setupCamera` relies on `Camera.mainCamera` existing; if it is null, the camera setup is skipped silently.
- The `loadingService.hide()` call in `ngAfterViewInit` assumes that the loading overlay is active when the view initializes.

## Configuration
No configuration.
