# ShaderGraphWindow (`src/editor/shader-graph/window/shader-graph-window.ts`)

This component manages the UI and state lifecycle for displaying either a full shader graph or a subgraph within an editor window.

## Look here to
- How to open a new shader graph or subgraph window using `ShaderGraphWindow.open`.
- Where to find the logic for saving the graph, including compilation and scene refresh.
- How to handle the difference in loading between a full graph and a subgraph (`kind` input).
- Where to modify the graph's visual mode (lit vs unlit) via `setMode`.
- What triggers the graph canvas to render its frame (`frame`).

## Not here
- The definition of a `ShaderGraphFile` or `ShaderGraphThumbnails` service logic ([editor/shader-graph/window/shader-graph-window.ts] refers to these services).
- The specific implementation of graph compilation or scene drawing ([editor/core/editor.service.md] is involved in scene updates).
- The structure of the underlying graph data itself (managed by `ShaderGraphState`).

## How it works
### Initializing the Window
1. `ShaderGraphWindow.open` is called to instantiate the window, passing `projectId`, `file`, and `kind`.
2. `ngAfterViewInit` triggers the `load` method.
3. `load` attempts to load user nodes first (`this.userNodes.load`).
4. If `kind` is 'subgraph', it reads the `UserNode` data, sets subgraph names/descriptions, and loads the graph state from the node.
5. If `kind` is 'graph', it loads the graph data directly from `this.files.load`.
6. Status is set to 'ready', and `requestAnimationFrame` calls `this.canvas()?.frame()`.
7. Finally, `this.files.images` is called to populate image options.

### Saving the Graph
1. The `save` method is called (e.g., via Ctrl+S).
2. If `kind` is 'subgraph', `saveSubgraph` is called, which saves the graph structure into a `UserNode` via `this.userNodes.save`.
3. If `kind` is 'graph', the current graph and compiled result are passed to `this.files.save`.
4. If saving succeeds and compilation occurred, `refreshShaderGraph` is called using the editor's GL and scene objects.

### Subgraph Saving Flow
1. `saveSubgraph` constructs a `UserNode` using `UserNodeFile.subgraph`.
2. It calls `this.userNodes.save` to persist the node data.
3. If successful, the state is marked saved and a notification is shown.

## Changing it
### Modifying Graph Loading Behavior
1. Change the logic inside `load()` to alter how `this.files.load` or `this.userNodes.read` is called based on `this.kind()`.
2. Ensure any necessary state updates (`this.state.load(...)`) are correctly applied after the data is retrieved.

### Altering Save Behavior for Graphs
1. Modify the `save()` method to change the data passed to `this.files.save` or to change the conditions under which `refreshShaderGraph` is called.
2. If changing compilation dependencies, ensure `this.state.result().compiled` is correctly populated before calling `this.files.save`.

## Contracts & pitfalls
- The `canClose()` method relies on `this.state.dirty()` being accurate; if state changes occur outside of methods that call `markDirty()`, closing might behave unexpectedly.
- The `save()` method only proceeds if `this.status()` is 'ready'; premature saving will be ignored.
- Subgraph saving relies on `UserNodeFile.subgraph` correctly constructing the `UserNode` from the current graph state.
- The `this.canvas()?.frame()` call in `load()` must be guarded against `this.canvas()` being null, which is handled by the optional chaining but should be noted if canvas initialization fails.

## Configuration
No configuration.
