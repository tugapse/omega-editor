# VsNodeDefinition (`editor/visual-script/nodes/vs-node-definition.ts`)

This file defines the structural contracts for visual script nodes, including port definitions, node settings, compilation context, and the methods used to emit TypeScript code for node execution.

## Look here to
- Define a new category for visual script nodes (e.g., 'networking').
- Specify the inputs and outputs for a new type of node.
- Implement the logic for how a node compiles to TypeScript code (`exec` or `eval`).
- Define custom settings options for a node's properties.
- Understand the context available during TypeScript code emission (`VsEmitContext`).

## Not here
- The definition of a visual script graph or node instance: ([../model/vs-types.md](/editor/visual-script/nodes/vs-types.md)).
- The specific implementation of node execution logic: ([../model/vs-types.md](/editor/visual-script/nodes/vs-types.md)).

## How it works
### Node Definition Structure
1. A `VsNodeDef` is defined, specifying its `type`, `category`, and `labelKey`.
2. It contains arrays of `VsPortDef` for `inputs` and `outputs`, and optionally `VsSettingDef` for configuration.
3. The node can optionally define an `event` structure, mapping a lifecycle method (`onStart`, `update`, etc.) to fixed data outputs.
4. For data-only nodes, the `eval` function is used, which accepts a `VsEmitContext` and returns a map of output port names to TypeScript expressions.
5. For execution nodes, the `exec` function is used, which accepts a `VsEmitContext` and performs side effects by calling `ctx.emitExec(...)`.

### TypeScript Compilation Context Flow
1. The compilation process provides a `VsEmitContext` to the node's `eval` or `exec` function.
2. Inside the context, the developer uses methods like `ctx.input(port)` to resolve linked inputs into TypeScript expressions.
3. `ctx.setting(id)` is used to retrieve configured values.
4. Execution flow is controlled by `ctx.emitExec(port)` for outgoing execution chains, or by `ctx.setOutput(port, expr)` to bind local expressions to data outputs.

## Changing it
### Adding a new Node Category
1. Add a new string literal to the `VsNodeCategory` union type.
2. Ensure that any node definition using this new category correctly implements its required interfaces.

### Implementing a Data-Only Node
1. Define the `VsNodeDef` structure, ensuring `inputs` and `outputs` are populated with `VsPortDef`.
2. Implement the `eval` function within `VsNodeDef`, accepting `VsEmitContext`.
3. Inside `eval`, use `ctx.input()` and `ctx.setting()` to build the required TypeScript expressions for each output port.

### Implementing an Execution Node
1. Define the `VsNodeDef` structure, ensuring `inputs` and `outputs` are populated.
2. Implement the `exec` function within `VsNodeDef`, accepting `VsEmitContext`.
3. Inside `exec`, use `ctx.emitExec(port)` to trigger downstream execution based on node logic.

## Contracts & pitfalls
- The `VsNodeDef.single` flag dictates if the node is restricted to one instance per graph (e.g., lifecycle events).
- The `VsEmitContext` must be used correctly: `eval` must return expressions, while `exec` must call `ctx.emitExec()`.
- `VsPortDef.default` provides the inline value if a port is unlinked; this must be handled correctly by the compilation logic.
- The `specialize` function allows dynamic modification of node definitions based on the specific `VsNode` instance, which must be handled carefully during graph traversal.

## Configuration
No configuration.
