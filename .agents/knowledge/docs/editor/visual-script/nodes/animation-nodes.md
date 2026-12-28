# Animation Nodes (`editor/visual-script/nodes/animation-nodes.ts`)

This file defines the set of available animation-related nodes (`ANIMATION_NODES`) used within the visual scripting editor, providing execution logic for playing, stopping, setting parameters, and triggering animations on entities.

## Look here to
- How to change the default behavior of the `animation.play` node's loop setting?
- Where is the logic to target an entity if the 'entity' input is not connected?
- How to add a new animation control node (e.g., one for blending)?
- What are the required inputs for the `animation.set_param` node?

## Not here
- The definition of `VsEmitContext` or `VsNodeDef` (see `./vs-node-definition`).
- The implementation of the `Animator` class or its methods (referenced via `ctx.useImport('Animator')`).

## How it works
### Defining Animation Nodes
1. The `ANIMATION_NODES` array is initialized, containing definitions for four specific nodes: `animation.play`, `animation.stop`, `animation.set_param`, and `animation.trigger`.
2. For each node, the `exec(ctx)` function is called when the node executes.
3. Inside `exec`, `ctx.useImport('Animator')` is called to make the `Animator` available in the generated script context.
4. The specific animation action (e.g., `play`, `stop`, `set`, `trigger`) is called on the target entity's `Animator` behaviour, using `targetExpr(ctx)` to determine the target entity.
5. Finally, `ctx.emitExec('exec')` signals the completion of the node's execution.

### Determining the Target Entity
1. The `targetExpr(ctx)` function checks if the `entity` input is linked in the context (`ctx.linked('entity')`).
2. If linked, it uses the value from `ctx.input('entity')`; otherwise, it defaults to `'this.parent'`.

## Changing it
### Adding a new animation node type
1. Define a new object conforming to `VsNodeDef` and add it to the `ANIMATION_NODES` array.
2. Define the required `inputs` and `outputs` for the new node.
3. Implement the `exec(ctx)` function, ensuring it calls `ctx.useImport('Animator')` and generates the correct script line using `ctx.line()`.

## Contracts & pitfalls
- The `targetExpr(ctx)` function assumes that if the 'entity' input is not linked, the parent context (`this.parent`) will correctly resolve to the intended target entity.
- All nodes rely on the existence and availability of an `Animator` behaviour on the target entity, which is imported via `ctx.useImport('Animator')`.
- The `animation.set_param` node casts the `value` input to `any` when generating code, which may hide type errors in the generated script.

## Configuration
No configuration.
