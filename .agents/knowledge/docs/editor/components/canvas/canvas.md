# Canvas (`src/editor/components/canvas/canvas.ts`)

This component manages the WebGL rendering surface for the editor, handling the game engine lifecycle, frame rendering loop, and performance statistics tracking.

## Look here to
- change how the canvas resizes when the containing stage changes size
- modify the frame rendering loop or timing logic (e.g., target FPS)
- implement custom logic that runs before or after the main engine render pass
- adjust the input handling throttling for Angular change detection
- change the default clear color used during rendering
- hook into the WebGL context creation event

## Not here
- The core game engine logic or scene definition: handled by the game engine instance within [editor/services/editor.service.md].
- How the viewport aspect ratio is calculated based on game view settings: defined in [editor/scene/game-view.md].
- The structure of scene statistics: defined in [editor/scene/scene-stats.md].
- The specific settings for the viewport clear color: managed by [editor/services/editor.settings.md].

## How it works
### Initialization and Setup
1. The constructor sets up subscriptions to `editorService.onCanvasRequestResize` and `editorService.onCanvasRequestReset`.
2. `ngAfterViewInit` calls `initWebGL()` to get the `WebGL2RenderingContext` and emits `onGlContextCreated`.
3. It sets up event listeners (`mousemove`, `mousedown`, etc.) on the canvas element, running these listeners outside of Angular's zone.
4. A `ResizeObserver` is attached to the `stage` element, which triggers `fitStage()` when the stage dimensions change, running within Angular's zone.
5. `requestAnimationFrame` is called to start the main `render` loop.

### Main Render Loop (`render`)
1. The `render` method is called via `requestAnimationFrame` and first tracks browser overhead using `trackBrowserOverhead()`.
2. It checks `shouldRender()` to determine if rendering should proceed based on `editorService.gameEngine?.isTabActive` and `editorService.gameEngine?.isWindowFocused`. If not, it calls `loopNextFrame()` and returns.
3. `editorService.prepareFrame()` is called, followed by `editorService.gameEngine?.update(delta)` to advance the simulation.
4. If the time since the last draw (`timeSinceLastDraw`) meets or exceeds `frameInterval`, the render pass is executed:
    a. `executeRenderPass()` is called, which clears the canvas using settings from `editorSettings.settings.viewportClearColor` or `defaultClearColor`, calls `editorService.onBeforeRender.next(this.gl)`, and then calls `editorService.gameEngine?.render()`.
    b. The CPU time for rendering and editor overhead is calculated.
    c. Frame statistics are accumulated, and if a full second has passed since `lastFpsUpdateTime`, `emitAndResetStats()` is called to emit `EngineStats` via the `stats` output and update `frameStats.latest`.
5. `tickAngularAfterInput()` is called to throttle Angular change detection based on input events.
6. `loopNextFrame()` schedules the next frame via `requestAnimationFrame`.

### Canvas Resizing (`fitStage`)
1. `fitStage()` determines the required canvas size. If `viewMode` is "game", it uses `GAME_ASPECTS` from [editor/scene/game-view.md] to calculate a fixed aspect ratio fit (`fitAspect`). Otherwise, it defaults to filling the stage.
2. If the calculated size differs from `canvasSize`, it updates `canvasSize`, triggers `cdr.detectChanges()`, calls `resizeCanvas(true)`, and notifies the editor service via `editorService.requestCanvasResize()`.

## Changing it
### Adjusting Frame Rate Target
1. Modify `this.targetFps` within the class definition to change the desired frame rate.
2. This will automatically update `this.frameInterval`, affecting when `executeRenderPass()` is called inside `render()`.

### Changing Initial Canvas Setup
1. Modify the `defaultClearColor` property to change the fallback color used when `editorSettings.settings.viewportClearColor` is missing.
2. This change affects the `gl.clearColor` call inside `executeRenderPass()`.

### Modifying Input Throttling
1. Change the static constants `ANGULAR_TICK_MS` or `ANGULAR_TICK_AFTER_MS` to alter the timing constraints for `tickAngularAfterInput()`.
2. This controls when `this.ngZone.run(() => {})` is executed after input events.

## Contracts & pitfalls
- The component relies on `editorService.gameEngine` being initialized before the first frame render, which happens in `ngAfterViewInit`.
- The `render` loop relies on `editorService.prepareFrame()` being called correctly to set up the frame state before `gameEngine?.update(delta)`.
- The `fitStage` logic assumes `GAME_ASPECTS` in [editor/scene/game-view.md] correctly maps the `gameAspect()` returned by `editorService`.
- `executeRenderPass` assumes `this.gl` is available and valid when rendering starts.
- `tickAngularAfterInput` uses `performance.now()` for timing, which is subject to system clock variations.

## Configuration
No configuration.
