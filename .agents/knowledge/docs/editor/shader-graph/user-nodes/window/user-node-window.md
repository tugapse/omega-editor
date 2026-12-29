# UserNodeWindow (`src/editor/shader-graph/user-nodes/window/user-node-window.ts`)

This component manages the UI and lifecycle for displaying and editing a user-defined node within a shader graph window, handling loading, previewing, and saving changes.

## Look here to
- How to trigger the opening of a user node window from another part of the application
- How to modify the node's GLSL code or its input/output ports in the UI
- Where to find the logic for compiling the node's output preview based on its current state
- How to implement custom keyboard shortcuts (like Ctrl+S) to trigger saving
- What the current state transitions are during loading, saving, and failure

## Not here
- The definition of the node structure itself: found in [../user-node.md](/editor/shader-graph/user-nodes/window/user-node.md).
- The specific logic for checking if a node is valid: handled by [../user-node-check.md](/editor/shader-graph/user-nodes/window/user-node-check.md).
- The service responsible for persisting the node data: [../user-nodes.service.md](/editor/shader-graph/user-nodes/window/user-nodes.service.md).
- The definition of the file reference object: found in [../user-node-file.md](/editor/shader-graph/user-nodes/window/user-node-file.md).

## How it works
### Initializing the Window
1. The component initializes by calling `load()` in `ngOnInit()`.
2. `load()` calls `this.nodes.read(this.projectId(), this.file().id)` to fetch the node data.
3. Upon successful read, `this.node` is set, `this.saved` is updated using `UserNodeFile.write(node)`, and `this.status` is set to 'ready'.
4. If reading fails, `this.status` is set to 'failed'.

### Saving the Node
1. The `save()` method is called, typically via the `onKey` handler.
2. It checks if `this.node()` exists and if `this.status()` is 'ready'.
3. `this.status` is set to 'saving'.
4. `this.nodes.save(this.projectId(), this.file(), node)` is called to persist the node.
5. If successful, `this.saved` is updated, and a success notice is shown.
6. If an error occurs, an error notice is shown.
7. Finally, `this.status` is reset to 'ready'.

### Preview Calculation Flow
1. The `trial` computed signal executes by calling `tryUserNode(this.gl, this.file().id, node, this.output())`.
2. The `output` computed signal determines the preview ID by checking `this.shown()` against `node.outputs`, falling back to the first output if necessary.
3. The `problems` computed signal aggregates errors: it first checks `userNodeProblems(node)` for internal node errors. If none exist, it uses the results from `this.trial()` to report GLSL errors or general errors.

## Changing it
### Modifying Node Data via UI Interaction
1. Call `protected edit(change: Partial<UserNode>)` to update the node state.
2. Call `protected setPorts(side: 'inputs' | 'outputs', ports: UserPort[])` to specifically update input or output ports.
3. Ensure that after modification, the `dirty` computed signal reflects the change by comparing `UserNodeFile.write(this.node()!)` against `this.saved()`.

### Controlling Window Visibility and State
1. Use the static method `UserNodeWindow.open(windows, projectId, file)` to launch or focus the window. This relies on `WindowService` to manage window instances.
2. To prevent closing when unsaved changes exist, implement logic that checks `this.dirty()` within `canClose()`.

## Contracts & pitfalls
- The component relies on `this.gl` (a WebGL2 context derived from a canvas) being available and valid for compilation via `tryUserNode`.
- The `dirty` computed signal relies on `UserNodeFile.write(this.node()!)` producing a string that can be reliably compared to `this.saved()`.
- The `canClose()` method uses `confirm()` which blocks execution; this behavior must be accounted for if asynchronous closing logic is introduced.
- The `saved` signal must be correctly initialized based on the initial state read from `UserNodeFile.write(node)` during `load()`.

## Configuration
No configuration.
