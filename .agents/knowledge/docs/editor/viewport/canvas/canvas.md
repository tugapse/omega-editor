# Canvas (`editor/viewport/canvas/canvas.ts`)

This file manages the WebGL canvas, controls the game engine lifecycle, handles rendering loops, and tracks performance statistics for the editor viewport.

## Look here to
- How do I trigger a full WebGL context re-initialization?
- Where is the logic to determine if a frame should be rendered based on editor state?
- How can I modify the canvas size based on the current editor view mode?
- What controls the timing and frequency of the frame rendering loop?
- Where are the hooks to inject custom rendering logic before or after the engine draws?

## Not here
- The definition of the `EngineStats` structure: see the interface within this file.
- The implementation details of the `EditorService` or `EditorSettingsService`: see [editor/core/editor.service.md](/editor/core/editor.service.md) or [editor/core/editor.settings.md](/editor/core/editor.settings.md).
- The logic for calculating the aspect ratio based on game view settings: see [editor/viewport/camera/game-view.md](/editor/viewport/camera/game-view.md).

## How it works
### Initialization and Setup
1. The `constructor` subscribes to `editorService.onCanvasRequestResize` to call `resizeCanvas(true)` and subscribes to `editorService.onCanvasRequestReset` to call `disposeWebGL()` followed by `initWebGL()`.
2. `ngAfterViewInit` calls `initWebGL()` to acquire the WebGL2 context, sets up event listeners for input (running outside Angular zone), observes the stage for resizing, and starts the main loop via `requestAnimationFrame(this.render.bind(this))`.
3. `initWebGL` attempts to get the "webgl2" context from the canvas element, emits `onGlContextCreated` on success, and calls `resizeCanvas()`.

### Main Rendering Loop
1. `render(timestamp)` is called by `requestAnimationFrame`.
2. It first calls `trackBrowserOverhead()`.
3. It checks `shouldRender()` to determine if rendering should proceed; if not, it calls `loopNextFrame()` and returns.
4. If rendering proceeds, `editorService.prepareFrame()` is called.
5. The engine update runs: `this.engineInput?.update(engine, delta, !!this.editorService.scene?.isRunning)`.
6. If `work === "draw"` and the frame time meets `this.frameInterval`, `executeRenderPass()` is called to draw the scene and editor layers.
7. Statistics are accumulated, and if one second has passed since `lastFpsUpdateTime`, `emitAndResetStats(timestamp)` is called.
8. Finally, `tickAngularAfterInput()` runs, followed by `loopNextFrame()` to schedule the next frame.

### Frame Drawing
1. `executeRenderPass()` checks if `this.gl` and `this.canvasElement` exist.
2. It polls and begins the `GpuTimer`, clears the canvas using `this.editorSettings.settings.viewportClearColor` or `this.defaultClearColor`.
3. It checks `this.viewMode()`: if "ui", it calls `this.uiStage.draw(this.gl)`; otherwise, it calls `this.editorService.gameEngine?.render()` after emitting `onBeforeRender`.
4. It records CPU time for rendering and editor tasks, ends the `GpuTimer`, and returns the measured times.

## Changing it
### Adjusting Frame Rate Target
1. Modify `this.targetFps` within `Canvas`.
2. Update `this.frameInterval` calculation if necessary, though it is derived from `this.targetFps`.

### Changing Canvas Sizing Logic
1. Modify `fitStage()` to use a different aspect ratio calculation or logic flow when determining `this.canvasSize`.
2. Ensure `this.cdr.detectChanges()` is called if the size change needs to propagate immediately to the UI.
3. Call `this.editorService.requestCanvasResize()` after updating `this.canvasSize` to notify the core editor.

### Modifying Render Pass Content
1. Modify `executeRenderPass()` to change the drawing logic inside the `if` block (e.g., changing what is drawn when `this.viewMode() === "ui"`).
2. If changing the clear color, update the fallback logic in `executeRenderPass()` to use a different default color.

## Contracts & pitfalls
- The rendering loop relies on `this.editorService.gameEngine` being available and functional before `ngAfterViewInit` completes.
- `shouldRender()` dictates when rendering occurs; if `this.editorService.gameEngine?.isTabActive` is false, no rendering happens, even if the canvas is visible.
- Input handling for mouse/wheel events is intentionally run outside Angular's zone to prevent performance degradation, relying on `tickAngularAfterInput()` to periodically re-enter the zone for UI updates.
- `fitStage()` relies on `GAME_ASPECTS` and `this.editorService.gameAspect()` being correctly set to determine the required canvas shape.
- The `GpuTimer` must be initialized correctly (`this.gpuTimer ??= new GpuTimer(this.gl)`) before being used in `executeRenderPass()`.

## Configuration
No configuration.
