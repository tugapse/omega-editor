# Canvas (`src/editor/viewport/canvas/canvas.ts`)

This file is responsible for hosting the WebGL canvas, managing the game engine lifecycle, running the rendering loop, and tracking detailed performance statistics for the editor viewport.

## Look here to
- How to trigger a full WebGL context re-initialization (e.g., on a view mode switch).
- Where to hook into the rendering pipeline before the game engine draws (`onBeforeRender`).
- How to modify the frame timing logic or adjust the target FPS (`targetFps`, `frameInterval`).
- Where to register custom input handlers for the canvas element (e.g., wheel, mouse events).
- How to change the default clear color used when rendering the canvas.
- Where to find the logic that determines if rendering should occur (`shouldRender`).

## Not here
- The definition of the `EngineStats` structure itself, which is an interface defined here.
- The logic for how the game engine updates or renders, which is delegated to `EditorService` ([editor/core/editor.service.md](editor/core/editor.service.md)).
- The specific implementation of the GPU timer, which is in `./gpu-timer`.
- The definition of camera aspect ratios, which is handled by `GameView` ([editor/viewport/camera/game-view.md](editor/viewport/camera/game-view.md)).

## How it works
### Initialization and Setup
1. The constructor sets up reactive subscriptions: it calls `fitStage()` when `editorService.viewMode()` or `editorService.gameAspect()` changes, and subscribes to `editorService.onCanvasRequestResize` to call `resizeCanvas(true)`.
2. `ngAfterViewInit` calls `initWebGL()` to get the WebGL2 context.
3. Input listeners (`mousemove`, `mousedown`, etc.) are set up outside Angular's zone to prevent performance degradation, noting the input time.
4. A `ResizeObserver` is attached to the stage element, which calls `fitStage()` when the stage size changes.
5. `requestAnimationFrame(this.render.bind(this))` starts the main rendering loop.

### Main Rendering Loop (`render`)
1. The loop first calls `trackBrowserOverhead()` to measure RAF scheduling time.
2. It checks `shouldRender()`: if false, it calls `loopNextFrame()` and exits.
3. If rendering is active, `editorService.prepareFrame()` is called, followed by `editorService.gameEngine?.update(delta)` to advance game logic.
4. It checks if enough time has passed since the last draw (`timeSinceLastDraw >= this.frameInterval`).
5. If the interval is met, it calls `executeRenderPass()` to draw the scene and editor overlays, calculates timing, and updates accumulators.
6. It checks if one second has passed since the last stat emission to call `emitAndResetStats(timestamp)`.
7. Finally, it calls `tickAngularAfterInput()` and `loopNextFrame()` to schedule the next frame.

### Frame Timing and Statistics Emission
1. `emitAndResetStats` calculates FPS and average times from accumulated values over the last second.
2. It emits the resulting `EngineStats` via the `stats` output and updates the `FrameStatsService` ([editor/viewport/engine-stats/frame-stats.service.md](editor/viewport/engine-stats/frame-stats.service.md)).
3. All accumulators and counters are reset after emission.

## Changing it
### Modifying Canvas Sizing Logic
1. Modify `fitStage()` to change how `canvasSize` is calculated based on `viewMode()` or `gameAspect()`.
2. Ensure `this.cdr.detectChanges()` is called if the size change needs to immediately update the view.
3. Call `this.resizeCanvas(true)` to apply the new dimensions to the DOM and WebGL viewport.

### Altering Rendering Pass Execution
1. Modify `executeRenderPass()` to change the sequence of calls to `editorService.onBeforeRender.next(this.gl)` or `editorService.gameEngine?.render()`.
2. Adjust the logic for determining the clear color by changing the fallback logic in `this.editorSettings.settings.viewportClearColor`.
3. If GPU timing is not supported, modify the logic in `executeRenderPass` to handle the `this.gpuTimer` initialization or polling.

## Contracts & pitfalls
- The rendering loop relies on `editorService.gameEngine?.isTabActive` and `editorService.gameEngine?.isWindowFocused` being accurate to decide whether to render.
- Input handling is performed outside Angular's zone; changes to input processing logic must account for this asynchronous nature.
- The `tickAngularAfterInput` throttling logic uses `ANGULAR_TICK_MS` (50ms) and `ANGULAR_TICK_AFTER_MS` (400ms); changing these affects responsiveness vs. performance.
- `fitStage` relies on `GAME_ASPECTS` ([@editor/viewport/camera/game-view.ts](editor/viewport/camera/game-view.md)) to determine the correct aspect ratio for the "game" view.

## Configuration
No configuration.
