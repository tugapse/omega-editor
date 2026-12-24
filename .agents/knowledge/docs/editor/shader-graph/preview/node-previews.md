# NodePreviews (`src/editor/shader-graph/preview/node-previews.ts`)

This file manages the rendering and state tracking for visual previews of nodes within a shader graph editor, utilizing a shared WebGL context to draw previews onto individual 2D canvases.

## Look here to
- How to trigger a graph rebuild after changes to the shader graph state.
- Where to register a new visual shape type for preview rendering.
- How to ensure previews are cleaned up when the component is destroyed.
- What conditions cause a preview to transition to the 'error' state.

## Not here
- The definition of a preview node: found in [../nodes/preview-node.md](/editor/shader-graph/preview/node-previews.md).
- The specific logic for compiling a graph preview: found in [../compiler/preview-compiler.md](/editor/shader-graph/preview/node-previews.md).
- The definition of the shader graph state: found in [../state/shader-graph.state.md](/editor/shader-graph/preview/node-previews.md).

## How it works
### Initializing and Rebuilding Previews
1. The `constructor` sets up an `effect` that watches `this.state.graph()`.
2. Upon graph change, `clearTimeout(this.timer)` is called, and a new timeout is set to call `this.rebuild(graph)` after `REBUILD_MS` (300ms).
3. `this.rebuild(graph)` filters the graph for active, non-collapsed preview nodes.
4. For each preview node, `compilePreview(graph, node.id)` is called to get the `CompiledShaderGraph`.
5. If compilation succeeds, `this.show(renderer, node.id, compiled)` is called to update the node's state.
6. The `states` signal is updated with the new map of `NodePreviewState`.
7. `this.redraw()` is called to render the updated states.

### Rendering the Previews
1. `this.redraw()` checks if a frame is already requested (`this.frame`) or if the `renderer` is missing; if so, it exits.
2. It requests the next animation frame using `requestAnimationFrame`.
3. Inside the frame callback, it iterates over all attached canvases (`this.canvases`).
4. For each canvas, it retrieves the corresponding node, determines its `shape` using `previewShape(node)`, and calls `renderer.setShape(shape)` and `renderer.draw(VIEWS[shape])`.
5. The resulting surface is drawn onto the node's 2D canvas using `ctx.drawImage`.
6. If any node is marked as moving (`this.moving.has(id)`), `again` is set to true, which triggers a recursive call to `this.redraw()` for the next frame.

## Changing it
### Adjusting the Preview Compilation Delay
1. Modify the `REBUILD_MS` constant at the top of the file to change the debounce time before previews are recompiled.
2. If the compilation logic needs to be adjusted, ensure the new logic respects the `compilePreview` function signature used in `rebuild`.

### Changing the Drawing Size
1. Modify the `DRAW_SIZE` constant to change the pixel dimensions used by the shared WebGL context.
2. If the canvas dimensions must change dynamically, update the `GraphPreviewRenderer` instantiation within `context()`.

## Contracts & pitfalls
- The `loadImage` function must be provided by the caller (via `inject` or setup) or it will default to rejecting promises.
- The `GraphPreviewRenderer` creation inside `context()` may fail (e.g., if WebGL2 is unavailable), resulting in `this.renderer` being `null`.
- The `this.shown` map relies on `JSON.stringify(compiled)` being a unique and stable representation of the `CompiledShaderGraph` for correct state tracking.
- The `redraw` loop relies on `this.moving` being correctly updated by `renderer.setGraph` to determine if continuous animation is required.

## Configuration
No configuration.
