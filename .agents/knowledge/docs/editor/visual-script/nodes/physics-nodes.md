# Physics Nodes (`editor/visual-script/nodes/physics-nodes.ts`)

This file defines the collection of nodes available in the 'physics' category for the visual scripting system, implementing various physics interactions like velocity manipulation and raycasting.

## Look here to
- How to implement or modify the 'physics.get_velocity' node logic?
- Where is the 'physics.raycast' node defined and how does it handle raycast results?
- What are the inputs and outputs for 'physics.set_velocity' when changing entity velocity?
- How to change the default impulse applied in 'physics.apply_impulse'?
- Which physics behaviors are available for nodes to access (e.g., 'RigidBodyBehaviour')?

## Not here
- The overall execution flow of the visual script: this is contained within the node definitions themselves.
- The definition of the `VsEmitContext` or `VsNodeDef`: these are imported from './vs-node-definition'.
- The implementation details of `RigidBodyBehaviour` or `PhysicsWorld`: these are imported/used within the node logic.

## How it works
### Node Definition Flow
1. The `PHYSICS_NODES` array holds definitions for all physics operations.
2. For evaluation nodes (like `physics.get_velocity`), the `eval(ctx)` function is called, which uses `targetExpr(ctx)` to determine the entity context and generates JavaScript code to calculate the output value.
3. For execution nodes (like `physics.set_velocity`), the `exec(ctx)` function is called, which uses `targetExpr(ctx)` to identify the target entity and generates JavaScript code to perform side effects (e.g., setting velocity) via `ctx.line()` and `ctx.emitExec()`.
4. The `physics.raycast` node uses `ctx.useImport('PhysicsWorld')` to access world functions and conditionally emits 'hit' or 'miss' execution signals based on the raycast result.

## Changing it
### Adding a new physics operation node
1. Define a new entry object conforming to `VsNodeDef` within the `PHYSICS_NODES` array.
2. Specify the `type`, `category` ('physics'), and `labelKey` for the new node.
3. Implement the `eval(ctx)` or `exec(ctx)` function, ensuring correct use of `ctx.useImport('RigidBodyBehaviour')` or `ctx.useImport('PhysicsWorld')` if external systems are needed.
4. Define the required inputs and outputs, paying attention to types like `entity`, `vec3`, `exec`, and `number`.

## Contracts & pitfalls
- `targetExpr(ctx)` assumes that if `ctx.linked('entity')` is false, the context should default to `this.parent` for entity resolution.
- Execution nodes rely on the existence of the specified physics behaviors (`RigidBodyBehaviour`) on the target entity.
- The `physics.raycast` node hardcodes the default ignore self parameter to `true` in its internal logic (`true` in the `raycast` call, though the input `ignoreSelf` is used to modify the parent context check).
- All vector inputs (`vec3`) are cast to `any` when passed into physics methods (`setLinearVelocity`, etc.).

## Configuration
No configuration.
