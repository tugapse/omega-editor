# Behaviour Nodes (`src/editor/visual-script/nodes/behaviour-nodes.ts`)

This file defines the collection of predefined nodes (`BEHAVIOUR_NODES`) that allow visual scripting to interact with entity behaviours, including getting, setting, and calling methods on behaviours.

## Look here to
- How do I retrieve a specific behaviour object from an entity in the visual script?
- Where is the logic to check if a retrieved behaviour is valid?
- How do I execute code to set a behaviour's active state?
- Which node should I use to read a specific property from a behaviour object?
- How do I trigger a method call on a behaviour object within the script execution?

## Not here
- The definition of a node structure: found in [./vs-node-definition.md](/editor/visual-script/nodes/vs-node-definition.md).
- The definition of the execution context: found in [./vs-node-definition.md](/editor/visual-script/nodes/vs-node-definition.md).

## How it works
### Defining Behaviour Nodes
1. The constant `BEHAVIOUR_NODES` is initialized as an array of `VsNodeDef` objects.
2. Each node definition specifies its `type`, `category`, and input/output ports.
3. For nodes like `behaviour.get`, the `eval` function constructs a string expression to find the behaviour based on the input `name`.
4. For nodes like `behaviour.set_active`, the `exec` function uses `ctx.line` to inject JavaScript code that modifies the behaviour's `active` property before emitting an execution signal.
5. For nodes like `behaviour.call_method`, the `exec` function constructs a variable assignment and then emits an execution signal.

### Getting Behaviour Expression
1. The `targetExpr(ctx)` helper function determines the entity context: it uses `ctx.input('entity')` if provided, otherwise it defaults to `'this.parent'`.
2. The `behaviour.get` node uses this target expression to build a string that finds the behaviour by class name or constructor name.

## Changing it
### Adding a new Behaviour Interaction Node
1. Define a new object adhering to the `VsNodeDef` structure within `BEHAVIOUR_NODES`.
2. Specify the required inputs (e.g., `behaviour` type) and outputs.
3. Implement the `eval` or `exec` function to define the node's behavior, ensuring it correctly uses `ctx.input()` for parameters.

## Contracts & pitfalls
- The `targetExpr` function assumes that if `ctx.linked('entity')` is false, the correct context is `'this.parent'`.
- Nodes using `exec` rely on `ctx.freshVar()` to safely introduce variables into the generated script context.
- When accessing properties or calling methods, the code relies on type assertion (`as any`), meaning runtime type safety is not guaranteed by the node logic.

## Configuration
No configuration.
