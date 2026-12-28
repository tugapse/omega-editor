# Particle Nodes (`editor/visual-script/nodes/particle-nodes.ts`)

This file defines the set of available particle system control nodes (`particles.play`, `particles.pause`, `particles.stop`, `particles.emit`) used within the visual scripting editor.

## Look here to
- add a new particle control action (e.g., a 'reset' node)
- modify the input or output requirements for particle nodes
- change how the target entity is resolved when linking inputs
- adjust the default values for particle node inputs like 'count' or 'clear'

## Not here
- The definition of `VsEmitContext` or `VsNodeDef` (see `./vs-node-definition.md`).
- The implementation of `ParticleSystemBehaviour` (referenced via `ctx.useImport('ParticleSystemBehaviour')`).

## How it works
### Node Definition Flow
1. The `PARTICLE_NODES` array is initialized, containing definitions for four specific particle actions.
2. For each node, the `exec(ctx)` function is called when the node is executed in the visual script context.
3. Inside `exec(ctx)`:
    a. `ctx.useImport('ParticleSystemBehaviour')` ensures the necessary behaviour class is available for scripting.
    b. `targetExpr(ctx)` determines the target entity, defaulting to `this.parent` if no entity is explicitly linked via the 'entity' input.
    c. The appropriate method (`play()`, `pause()`, `stop({...})`, or `emit(...)`) is called on the target entity's behaviour, using values provided by `ctx.input()`.
    d. `ctx.emitExec('exec')` passes control to the next node in the execution chain.

## Changing it
### Adding a new particle control node
1. Define a new node object conforming to `VsNodeDef` structure.
2. Set the `type` (e.g., 'particles.reset') and `category` ('particles').
3. Implement the `exec(ctx)` function to call the desired method on the target entity's behaviour.
4. Append the new node definition to the `PARTICLE_NODES` array.

## Contracts & pitfalls
- The `targetExpr(ctx)` function relies on the 'entity' input being linked; if not linked, it defaults to `this.parent`.
- Node execution assumes the target entity possesses a `ParticleSystemBehaviour` instance accessible via `getBehaviour(ParticleSystemBehaviour)`.
- The `particles.stop` node requires the 'clear' input to be a boolean value that can be correctly interpolated into the JavaScript call string.

## Configuration
No configuration.
