# App Component (`src/app/app.ts`)

This component serves as the root of the application, managing the lifecycle of the Omega Game Engine scene, handling scene loading events, and setting up the initial rendering environment.

## Look here to
- How do I hook into the application when a new scene finishes loading?
- Where is the logic to initialize the `Camera` within the editor environment?
- How is the application cleaned up when the component is destroyed?
- Which services are responsible for managing the loading overlay visibility?

## Not here
- The definition of the `Scene` object itself: managed by the engine integration.
- The implementation details of scene loading: handled by `EditorService` ([editor/core/editor.service.md]).
- The logic for listening to help key presses: handled by `HelpKey` ([editor/help/help-key.service.md]).

## How it works
### Application Initialization Flow
1. The `App` component is constructed, subscribing to `editorService.onSceneLoaded` and setting up a listener via `inject(DestroyRef).onDestroy(inject(HelpKey).listen())`.
2. Upon view initialization (`ngAfterViewInit`), `loadingService.hide()` is called to dismiss any loading indicators.
3. When `editorService.onSceneLoaded` emits a new scene, `onEditorLoadScene` is called, which sets the internal `scene` property and calls `initializeScene`.
4. `initializeScene` calls `scene.initialize()` and then executes `setupCamera`.
5. `setupCamera` ensures `Camera.mainCamera.updateInEditor` is true, calls `Camera.mainCamera.update(0)`, and sets the camera's aspect ratio using `CanvasViewport.rendererWidth / CanvasViewport.rendererHeight`.
6. When the component is destroyed (`ngOnDestroy`), `this.scene?.destroy()` is called to clean up the active scene.

## Changing it
### Modifying Scene Initialization Logic
1. Modify the `initializeScene` method to incorporate new setup steps after `this.scene.initialize()`.
2. If the new setup requires configuration, ensure any necessary dependencies are available via `inject()`.
3. Verify that `setupCamera` is still called to maintain rendering integrity.

### Changing Camera Setup Behavior
1. Modify the `setupCamera` method to alter how `Camera.mainCamera` is configured (e.g., changing `updateInEditor` or the update frequency).
2. If the aspect ratio calculation needs to change, update the division used in `Camera.mainCamera.aspectRatio = CanvasViewport.rendererWidth / CanvasViewport.rendererHeight`.

## Contracts & pitfalls
- The component relies on `EditorService` emitting a valid `Scene` object upon successful loading.
- The `ngOnDestroy` hook *must* call `this.scene?.destroy()` to prevent resource leaks from the Omega Game Engine.
- `setupCamera` assumes `Camera.mainCamera` exists; the guard `if (!Camera.mainCamera) return;` handles its absence.
- The component uses `ChangeDetectionStrategy.Eager`, meaning state changes are immediately reflected, which is critical for correct lifecycle management.

## Configuration
No configuration.
