# Transform Nodes (`editor/visual-script/nodes/transform-nodes.ts`)

This file defines the collection of nodes available for manipulating the transform properties (position, rotation, scale) of entities within the visual scripting system.

## Look here to
- find the node definition for getting an entity's local position
- implement a node to set an entity's world position
- add a new transform operation like setting the entity's forward vector
- modify the default values for the 'delta' input on `transform.translate`
- understand how the target entity is determined when calling transform methods

## Not here
- The definition of `VsEmitContext` or `VsNodeDef` ([./vs-node-definition.md]).
- The specific implementation of entity access or vector math ([entity module]).

## How it works
### Node Definition Loading
1. The module exports `TRANSFORM_NODES`, which is a constant array containing definitions for all transform operations.
2. Each entry in the array defines a specific transform action (e.g., `transform.get_position`).
3. For nodes with an `eval` function, the expression is evaluated to produce a value output.
4. For nodes with an `exec` function, the function executes code generation steps (`ctx.line`, `ctx.emitExec`) to perform the transformation logic.

### Target Entity Resolution
1. The `targetExpr(ctx)` helper function determines which entity the transform operation applies to.
2. It checks if the node has an 'entity' input linked; if so, it uses the linked entity input; otherwise, it defaults to `this.parent`.

## Changing it
### Adding a new transform node
1. Define a new object conforming to `VsNodeDef` and add it to the `TRANSFORM_NODES` array.
2. Ensure the `type`, `category` ('transform'), and `labelKey` are appropriate for the new functionality.
3. Implement the `eval` or `exec` function to define the node's behavior, referencing `targetExpr(ctx)` as needed.

## Contracts & pitfalls
- The `targetExpr(ctx)` function dictates that if an 'entity' input is not explicitly linked, the operation defaults to acting on the node's parent entity.
- Nodes using `exec` rely on `ctx.freshVar()` to safely introduce temporary variables into the generated code.
- All transformation setters (`set_position`, `set_rotation`, etc.) use optional chaining (`?.`) on the result of `targetExpr(ctx)` to prevent runtime errors if the target entity is null/undefined.

## Configuration
No configuration.
