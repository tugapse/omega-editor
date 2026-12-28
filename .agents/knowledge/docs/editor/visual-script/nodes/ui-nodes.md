# UI Nodes (`editor/visual-script/nodes/ui-nodes.ts`)

This file defines the static list of UI-related nodes available in the visual scripting system, specifically providing nodes to read and write text properties of entities.

## Look here to
- How do I add a new UI node type to the visual scripting graph?
- Where is the definition for the 'ui.get_text' node located?
- How is the target entity determined when executing a UI node?
- What are the inputs and outputs for the 'ui.set_text' node?

## Not here
- The definition of `VsNodeDef` and `VsEmitContext` is in `./vs-node-definition`.
- The specific implementation of `TextBehaviour` is imported via `ctx.useImport('TextBehaviour')`.

## How it works
### Defining UI Nodes
1. The `UI_NODES` constant holds an array of `VsNodeDef` objects, each representing a specific UI functionality.
2. For `ui.get_text`, the `eval(ctx)` function constructs a string expression that attempts to retrieve the `text` property from the entity's `TextBehaviour`.
3. For `ui.set_text`, the `exec(ctx)` function first checks if the entity has a `TextBehaviour`; if so, it assigns the input text value to the behaviour's `text` property and emits an execution signal.

## Changing it
### Adding a new UI node
1. Define a new object conforming to `VsNodeDef` structure.
2. Add this new object to the `UI_NODES` array in `editor/visual-script/nodes/ui-nodes.ts`.
3. Ensure the new node's `eval` or `exec` logic correctly interacts with the `VsEmitContext`.

## Contracts & pitfalls
- The `targetExpr(ctx)` function defaults to `'this.parent'` if the 'entity' input is not linked, which dictates the execution context's parent entity.
- Nodes rely on the existence and correct implementation of `TextBehaviour` being available via `ctx.useImport('TextBehaviour')`.
- The `ui.set_text` node requires the 'exec' input to trigger the write operation.

## Configuration
No configuration.
