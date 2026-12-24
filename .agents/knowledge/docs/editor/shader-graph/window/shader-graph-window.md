# ShaderGraphWindow (`src/editor/shader-graph/window/shader-graph-window.ts`)

This component manages the UI and state for displaying and editing either a full shader graph or a subgraph within an editor window.

## Look here to
- How do I open a shader graph or subgraph in a new editor window?
- Where is the logic for saving the graph and triggering a scene update?
- How can I change the default mode ('unlit' or 'lit') of the output node?
- What is the flow when loading a subgraph versus a standard graph file?
- How is the window's ability to close checked when there are unsaved changes?

## Not here
- The definition of a shader graph file structure: see [editor/shader-graph/window/shader-graph-window.ts](/editor/shader-graph/window/shader-graph-window.md) for `ShaderGraphFile`.
- The implementation of graph rendering: see [editor/shader-graph/window/shader-graph-window.ts](/editor/shader-graph/window/shader-graph-window.md) for `GraphCanvas`.
- The service responsible for managing project windows: see [editor/shell/window/window.service.ts](/editor/shell/window/window.service.md).

## How it works
### Opening the Window
1. Call `ShaderGraphWindow.open(windows, projectId, file, kind)` to initiate the window opening process, which uses `windows.openOnceWhere` from [editor/shell/window/window.service.ts](/editor/shell/window/window.service.md).

### Loading the Graph/Subgraph
1. `ngAfterViewInit` triggers `load()`.
2. `load()` first calls `this.userNodes.load(this.projectId(), true)` to load user nodes.
3. If `kind()` is 'subgraph', it reads the node via `this.userNodes.read()`, sets `subgraphName` and `subgraphDescription`, sets `state.subgraphType`, and calls `this.state.load()` with the node's graph data.
4. If `kind()` is 'graph', it calls `this.files.load(this.projectId(), this.file())` and passes the result to `this.state.load()`.
5. On success, `status` is set to 'ready', and `requestAnimationFrame` calls `this.canvas()?.frame()`.
6. On failure, `status` is set to 'failed'.
7. After loading, `this.files.images(this.projectId())` is called to populate `this.images`.

### Saving the Graph
1. `save()` is called, first checking if `status()` is 'ready'.
2. If `kind()` is 'subgraph', `saveSubgraph()` is called.
3. If 'graph', it retrieves the current graph and compiled result from `this.state.result()`.
4. It calls `this.files.save()` to persist the graph and compiled data.
5. If saving succeeds and compiled data exists, `refreshShaderGraph` is called to redraw materials using the new URI.
6. If compiled, `this.thumbnails.take()` is called.
7. `status` is set back to 'ready'.

### Saving the Subgraph
1. `saveSubgraph()` constructs a `UserNode` using `UserNodeFile.subgraph()`.
2. It calls `this.userNodes.save()` to persist the subgraph node.
3. If successful, `state.markSaved()` is called, and a status notice is shown.

## Changing it
### Modifying Graph Loading Logic
1. Modify the conditional logic inside `load()` to change how `this.state.load()` is called based on `this.kind()`.
2. Ensure that if the loading path changes, the necessary data structures are correctly initialized in `ShaderGraphState` or `UserNodesService`.

### Changing Save Behavior for Graphs
1. Modify the `save()` method to alter the data passed to `this.files.save()` or change the condition under which `refreshShaderGraph` is called.
2. If changing the save trigger, ensure that `this.state.markSaved()` is called correctly based on the outcome of `this.files.save()`.

### Altering Subgraph Persistence
1. Change the logic within `saveSubgraph()` to modify how the `UserNode` is constructed via `UserNodeFile.subgraph()`.
2. Update the success/failure handling in `saveSubgraph()` to reflect any new outcomes from `this.userNodes.save()`.

## Contracts & pitfalls
- The `canClose()` method relies on `this.state.dirty()` being accurate; unsaved changes will trigger a confirmation dialog using `tr('question.discard_changes', { path: this.file().path })`.
- The `save()` method requires `status()` to be 'ready' to proceed; otherwise, it returns immediately.
- When saving a graph, the component relies on `this.state.graph() === graph` to determine if `this.state.markSaved()` should be called.
- The `loadImage` function must correctly resolve URIs using `this.files.blob(this.projectId(), uri)` for `NodePreviews` to function.

## Configuration
No configuration.
