# UserNodeWindow (`src/editor/shader-graph/user-nodes/window/user-node-window.ts`)

This component manages the UI window for editing a user-defined shader node, handling loading, live preview, saving, and compilation triggers.

## Look here to
- How to open or bring the `UserNodeWindow` to the front for a specific node file.
- Where to implement the logic for saving the node and triggering graph recompilation.
- How to update the node's properties (inputs/outputs) while the window is open.
- Where the live GLSL preview and associated compilation errors are calculated.
- How to check if the node has unsaved changes before closing the window.

## Not here
- The definition of `UserNode` or `UserPort`: defined in [../user-node.md](/editor/shader-graph/user-nodes/user-node.md).
- The logic for checking node validity: handled by `tryUserNode` in [../user-node-check.md](/editor/shader-graph/user-nodes/user-node-check.md).
- The service responsible for file persistence: `UserNodesService` ([../user-nodes.service.md](/editor/shader-graph/user-nodes/user-nodes.service.md)).

## How it works
### Initializing the Window
1. `UserNodeWindow.open` is called via `WindowService` to display the component, passing `projectId` and `file` inputs.
2. `ngOnInit` calls `load()`.
3. `load()` attempts to read the node using `this.nodes.read(projectId, file.id)`.
4. If successful, `this.node` is set, `this.saved` is set based on `UserNodeFile.write(node)`, and `this.status` becomes 'ready'.
5. If an error occurs, `this.status` becomes 'failed'.

### Live Preview and Error Calculation
1. `this.trial()` computes the result of `tryUserNode` using the current node state and the selected output ID (`this.output()`).
2. `this.problems()` aggregates errors: it first checks for internal node problems using `userNodeProblems(node)`, and if none exist, it incorporates problems/errors from the `this.trial()` result.

### Saving the Node
1. `save()` is triggered by the Ctrl+S keybinding (`onKey`) or manually.
2. It checks if `this.node()` exists and `this.status()` is 'ready'.
3. `this.status` is set to 'saving'.
4. `this.nodes.save(projectId, file, node)` is called, which returns a list of affected graphs.
5. If successful, `this.saved` is updated, and a success notice is shown.
6. `this.status` is reset to 'ready'.

## Changing it
### Modifying Node Inputs/Outputs
1. Call `protected setPorts('inputs' | 'outputs', ports)` to update the node's port array.
2. This internally calls `protected edit()`, which updates the `this.node` signal, automatically triggering recalculations for `dirty` and `problems`.

### Implementing a Custom Save Action
1. Modify the `protected async save()` method.
2. Ensure any custom side effects are executed before or after calling `this.nodes.save()`.
3. If the save logic changes, verify that the `this.saved` state correctly reflects the new persistence mechanism.

## Contracts & pitfalls
- The component relies on `UserNodeFile.write(node)` to determine the canonical saved state; any change to this serialization must be reflected here.
- The `this.gl` context is created once in the constructor and must be explicitly released in `ngOnDestroy` via `loseContext()`.
- The `canClose()` method relies on `this.dirty()` being accurate to prevent data loss; ensure `UserNodeFile.write` correctly reflects the current state of `this.node()`.
- The `tryUserNode` function must handle the `this.gl` context correctly during compilation attempts.

## Configuration
No configuration.
