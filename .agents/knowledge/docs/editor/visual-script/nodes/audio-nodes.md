# Audio Nodes (`src/editor/visual-script/nodes/audio-nodes.ts`)

This file defines the set of available visual script nodes specifically for audio manipulation, including playing, stopping, and setting the volume of audio emitters.

## Look here to
- implement a new audio control node (e.g., pause, loop)
- change the default behavior of the `audio.play` node when no clip is provided
- modify how the target entity is resolved for audio operations
- adjust the input types or default values for `audio.stop` or `audio.set_volume`

## Not here
- The definition of the base node structure: handled by `./vs-node-definition`.
- The implementation of `AudioEmitterBehaviour`: this is an external dependency used by the nodes.

## How it works
### Executing an Audio Node
1. The execution flow begins when an input port of one of the nodes in `AUDIO_NODES` receives an execution signal (`exec`).
2. The `exec` function for the specific node is called, receiving a `VsEmitContext`.
3. The context first determines the target entity using `targetExpr(ctx)`, which defaults to `this.parent` unless an entity is explicitly linked.
4. The node uses `ctx.useImport('AudioEmitterBehaviour')` to ensure the necessary behaviour is available for scripting.
5. Based on the node type (`audio.play`, `audio.stop`, or `audio.set_volume`), the appropriate line of code is generated using `ctx.line()` to interact with the entity's `AudioEmitterBehaviour`.
6. Finally, `ctx.emitExec('exec')` signals the completion of the node's execution, passing control to the next node in the sequence.

## Changing it
### Adding a new audio node type
1. Define a new object conforming to `VsNodeDef` and add it to the `AUDIO_NODES` array.
2. Specify the `type`, `category` ('audio'), and `labelKey` for the new node.
3. Define the necessary `inputs` and `outputs` for the new node.
4. Implement the `exec(ctx)` function to generate the required scripting logic, ensuring it calls `ctx.useImport('AudioEmitterBehaviour')`.

## Contracts & pitfalls
- The `targetExpr(ctx)` function relies on the entity being either explicitly linked or defaulting to `this.parent` for the operation to succeed.
- All nodes rely on the target entity having a behaviour accessible via `getBehaviour(AudioEmitterBehaviour)`.
- The `audio.stop` node expects the `fade` input to be an array containing a number, defaulting to `[0]`.
- The `audio.set_volume` node expects the `volume` input to be a number, defaulting to `[1]`.

## Configuration
No configuration.
