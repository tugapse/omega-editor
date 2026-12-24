# Canvas (`src/editor/viewport/canvas/canvas.ts`)

This component manages the WebGL canvas, orchestrates the game engine lifecycle, handles rendering loops, and tracks performance statistics for the editor viewport.

## Look here to
- determine when the WebGL2 rendering context is successfully available
- understand how the canvas size is calculated based on the current view mode and stage dimensions
- find the entry point for the main rendering loop (`render` method)
- modify the logic that determines if rendering should occur (`shouldRender` method)
- adjust the timing for Angular change detection after input events (`tickAngularAfterInput` method)

## Not here
- The definition of the `EngineStats` interface: found within this file.
- The implementation details of the `EditorService` or `EditorSettingsService`: see [editor/core/editor.service.md](/editor/core/editor.service.md) or [editor/core/editor.settings.md](/editor/core/editor.settings.md).
- The logic for drawing the UI elements: handled by [editor/ui/stage/ui-stage.service.md](/editor/ui/stage/ui-stage.service.md).

## How it works
### Initialization and Setup
1. The constructor subscribes to `editorService.onCanvasRequestResize` to trigger `resizeCanvas(true)` and sets up an `effect` to call `fitStage()` whenever `editorService.viewMode()` or `editorService.gameAspect()` changes.
2. `ngAfterViewInit` calls `initWebGL()` to get the WebGL2 context, sets up input listeners (mouse, keyboard) outside Angular's zone, observes the stage for resizing, and starts the `requestAnimationFrame` loop by calling `render()`.
3. `initWebGL()` attempts to get the "webgl2" context; if successful, it emits `onGlContextCreated` and calls `resizeCanvas()`.
4. `setupWindowEvents()` registers listeners for window resize, contextmenu prevention, and mouse/wheel events on the canvas element.

### Main Rendering Loop
1. `render(timestamp)` is the entry point, called by `requestAnimationFrame`. It first calls `trackBrowserOverhead()`.
2. It checks `shouldRender()` to determine if rendering is necessary. If not, it calls `loopNextFrame()` and exits.
3. If rendering proceeds, `editorService.prepareFrame()` is called, followed by `editorService.gameEngine?.update(delta)` to advance game logic.
4. If the frame interval condition (`timeSinceLastDraw >= this.frameInterval`) is met, `executeRenderPass()` is called to draw the scene and editor elements.
5. Statistics are accumulated during the render pass, and if a second has passed since the last stat emission, `emitAndResetStats(timestamp)` is called to emit the `stats` event.
6. Finally, `tickAngularAfterInput()` runs, followed by `loopNextFrame()` to schedule the next frame.

### Canvas Sizing Flow
1. `ResizeObserver` on the stage triggers `ngZone.run(() => this.fitStage())` when the stage size changes.
2. `fitStage()` determines the required canvas size based on `viewMode()` and `editorService.gameAspect()`. If the size changes, it updates `this.canvasSize`, calls `cdr.detectChanges()`, and then calls `resizeCanvas(true)`.
3. `resizeCanvas(force)` reads the current client dimensions of the canvas element, updates the HTML attributes, calls `pace.wake()`, and sets the WebGL viewport.

## Changing it
### Changing the target FPS
1. Modify `this.targetFps` within the `Canvas` class definition.
2. This will automatically change the `frameInterval` used in `render()`.

### Altering the rendering logic (UI vs Game)
1. Modify the conditional logic inside `executeRenderPass()` to change when `this.uiStage.draw(this.gl)` or `this.editorService.gameEngine?.render()` is called.
2. Ensure that any changes to the rendering path are reflected in the timing measurements used in `emitAndResetStats()`.

### Modifying input handling timing
1. Adjust `Canvas.ANGULAR_TICK_MS` or `Canvas.ANGULAR_TICK_AFTER_MS` to change the throttling behavior of `tickAngularAfterInput()`.
2. If changing these values affects the perceived responsiveness, ensure the associated tests in the repository are updated.

## Contracts & pitfalls
- The component relies on `editorService.gameEngine` being initialized and available before the first frame render.
- `fitStage()` relies on `GAME_ASPECTS` containing the correct ratio for the active `editorService.gameAspect()`.
- `executeRenderPass()` assumes that if `viewMode()` is "ui", the `uiStage.draw(this.gl)` call is safe to execute.
- The frame timing calculations in `emitAndResetStats` are based on accumulated values; sudden, large spikes in frame time will be averaged out over the next second.

## Configuration
No configuration.
