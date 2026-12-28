# Debug Nodes (`editor/visual-script/nodes/debug-nodes.ts`)

This file defines the static collection of debug nodes available for use within the visual scripting environment.

## Look here to
- Add a new logging or warning node to the debug category.
- Modify the execution logic for the `debug.log` node.
- Change the input or output ports for existing debug nodes.
- Update the label keys used for displaying debug nodes in the UI.

## Not here
- The definition of a node structure: provided by `VsNodeDef` in [editor/visual-script/nodes/vs-node-definition.md](/editor/visual-script/nodes/vs-node-definition.md).
- The execution context (`ctx`) methods like `ctx.line` or `ctx.emitExec`.

## How it works
### Defining Debug Nodes
1. The constant `DEBUG_NODES` is initialized as an array of `VsNodeDef` objects.
2. Each node definition (`debug.log` or `debug.warn`) specifies its type, category, and UI labels.
3. The `exec(ctx)` function for each node is called during script execution.
4. For `debug.log`, the node executes `console.log()` using the message input and then calls `ctx.emitExec('exec')`.
5. For `debug.warn`, the node executes `console.warn()` using the message input and then calls `ctx.emitExec('exec')`.

## Changing it
### Adding a new debug node (e.g., `debug.error`)
1. Define a new object conforming to `VsNodeDef` within the `DEBUG_NODES` array.
2. Set the `type` (e.g., `'debug.error'`) and `category` (e.g., `'debug'`).
3. Define the required `inputs` and `outputs`, mirroring existing patterns.
4. Implement the `exec(ctx)` function to call the appropriate logging method (e.g., `console.error(...)`) and emit the execution signal.

## Contracts & pitfalls
- The `exec` function must correctly call `ctx.emitExec('exec')` to signal the next node in the execution flow.
- The `message` input defaults to an empty string (`''`) if not provided.
- The node relies on the `VsNodeDef` structure provided by [editor/visual-script/nodes/vs-node-definition.md](/editor/visual-script/nodes/vs-node-definition.md).

## Configuration
No configuration.
