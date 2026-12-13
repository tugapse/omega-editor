# App Component (`src/app/app.ts`)

This component serves as the root application shell, managing the lifecycle of the Omega game engine scene integration within the Angular application.

## Look here to
- How to hook into the scene loading process when the editor loads a scene?
- Where is the main game engine scene object (`Scene`) stored and managed?
- How to ensure the game engine scene is properly cleaned up when the application component is destroyed?
- How to configure the main camera settings after a scene is loaded?

## Not here
- The logic for loading or managing editor assets: handled by [editor/services/editor.service.md](/editor/services/editor.service.md).
- The entry point for the entire application: defined in [main.md](/main.md).
- The specific implementation details of the game engine components like `Camera` or `CanvasViewport`.

## How it works
### Initialization and Setup
1. The `App` constructor runs, immediately calling `this.omegaCoreBridge.runTestCalculation()`.
2. It subscribes to `this.editorService.onSceneLoaded` to listen for scene events.
3. When a scene is loaded, `onEditorLoadScene` is called, which sets the `scene` property and calls `initializeScene`.
4. `initializeScene` sets the scene, calls `this.scene.initialize()`, and then calls `setupCamera`.
5. `setupCamera` checks for `Camera.mainCamera`, sets `updateInEditor` to true, updates the camera at time 0, and sets the aspect ratio based on `CanvasViewport`.
6. On component destruction (`ngOnDestroy`), `this.scene?.destroy()` is called to clean up the engine.
7. On view initialization (`ngAfterViewInit`), `this.loadingService.hide()` is called to dismiss any loading indicators.

## Changing it
### Modifying Camera Initialization Logic
1. Modify `setupCamera` to change how `Camera.mainCamera` is accessed or configured.
2. Ensure any changes to camera properties are reflected in the `CanvasViewport` dimensions if they are dependent on rendering size.

### Altering Scene Loading Subscription
1. Change the subscription logic in the `App` constructor to listen for different events from `EditorService`.
2. Update the `onEditorLoadScene` method signature if the incoming `Scene` object structure changes.

## Contracts & pitfalls
- The component relies on `EditorService` emitting a `Scene` object via `onSceneLoaded` before `ngAfterViewInit` runs, otherwise, `this.scene` might be undefined when `ngOnDestroy` is called.
- The `setupCamera` method assumes `Camera.mainCamera` exists; it includes a guard clause (`if (!Camera.mainCamera) return;`) but external changes to the engine state could bypass this.
- The component uses `ChangeDetectionStrategy.Eager`, meaning state changes are processed immediately, which is relevant for debugging component reactivity.

## Configuration
No configuration.
