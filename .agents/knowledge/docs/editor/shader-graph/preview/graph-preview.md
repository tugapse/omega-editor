# GraphPreview (`src/editor/shader-graph/preview/graph-preview.ts`)

This component manages the visual preview of a compiled shader graph, handling rendering, user interaction (rotation/zoom), and delayed recompilation based on input changes.

## Look here to
- How to trigger a shader graph recompilation after a delay?
- Where to set the initial shape ('sphere', 'cube', or 'plane') for the preview?
- How to implement custom image loading for the preview assets?
- How to hook into the rendering lifecycle to handle user input like dragging or wheel scrolling?
- What is the delay (`REBUILD_MS`) before a newly provided `CompiledShaderGraph` is rendered?

## Not here
- The definition of `CompiledShaderGraph`: provided by `omega-game-engine`.
- The specific implementation of the rendering logic: handled by `GraphPreviewRenderer` ([./graph-preview-renderer.md](/src/editor/shader-graph/preview/graph-preview-renderer.md)).
- The definition of image loading logic: provided by the `PreviewImageLoader` input.

## How it works
### Initializing the Preview
1. The component initializes by setting up a `ResizeObserver` on the canvas to trigger a redraw upon resizing.
2. In `ngAfterViewInit`, a `GraphPreviewRenderer` is instantiated, receiving the canvas, the `loadImage` function, and a callback for `redraw`.
3. If a `compiled` graph is present, `rebuild` is called immediately.

### Handling Shader Graph Updates
1. An `effect` watches the `compiled` input.
2. When `compiled` changes, the existing `timer` is cleared, and a new `setTimeout` is scheduled to call `rebuild` after `REBUILD_MS`.
3. `rebuild` calls `this.renderer.setGraph(compiled)` and updates `glError`, then calls `redraw`.

### Rendering Loop (Animation)
1. The `redraw` method checks if a renderer exists and if `this.frame` is falsy (meaning no animation frame is currently active).
2. It requests the next animation frame using `requestAnimationFrame`.
3. Inside the callback, it resets `this.frame` to 0, calls `this.renderer.draw(this.view)`, and recursively calls `redraw` if `this.renderer.animated` is true and the canvas is connected.

### Handling User Interaction
1. `onDown` captures the pointer ID and records the initial coordinates for dragging.
2. `onMove` updates `this.view.yaw` and `this.view.pitch` based on pointer movement, then calls `redraw`.
3. `onWheel` modifies `this.view.distance` based on the scroll delta and calls `redraw`.

## Changing it
### Adjusting Rebuild Delay
1. Change the value of `REBUILD_MS` constant.
2. Verify that the `effect` correctly clears and resets the `timer` upon input change.

### Modifying View Camera Behavior
1. Update the initial values in `this.view` object (e.g., `yaw: 0.5, pitch: 0.3, distance: 4.2`).
2. Adjust the multipliers (e.g., `0.01` in `onMove`) or clamping limits (`-1.4`, `1.4`) within `onMove` and `onWheel` to change sensitivity or bounds.

## Contracts & pitfalls
- The component relies on the `compiled` input being provided to initiate rendering; if null, no rendering occurs until it is set.
- The rendering loop (`redraw`) relies on `this.renderer.animated` being true to continue drawing after user interaction stops.
- Pointer events (`onDown`, `onMove`, `onUp`) must be correctly attached to the canvas element for interaction to function.
- The `GraphPreviewRenderer` must successfully initialize in `ngAfterViewInit`, otherwise `this.failed` is set to true.

## Configuration
No configuration.
