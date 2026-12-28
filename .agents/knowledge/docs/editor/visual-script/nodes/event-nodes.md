# Event Nodes (`src/editor/visual-script/nodes/event-nodes.ts`)

This file defines the static array `EVENT_NODES`, which contains the definitions for various event-related nodes used within the visual scripting editor.

## Look here to
- find the definition for the 'event.start' node
- see the structure for the 'event.collision_enter' node outputs
- determine how the 'event.on_custom' node customizes its label
- locate the implementation logic for 'event.emit_custom'
- check the available event types in the visual script system

## Not here
- The definition of `VsNodeDef`: referenced from './vs-node-definition'.
- The actual execution context or how `ctx.emitExec` works: these are external to this definition file.

## How it works
### Defining Event Nodes
1. The file initializes the constant `EVENT_NODES` as an array of `VsNodeDef` objects.
2. Each object in the array defines a specific event node type (e.g., 'event.start', 'event.update', 'event.collision_enter').
3. For nodes like 'event.on_custom', a `specialize` function is used to dynamically modify the node's label based on the 'name' setting value.
4. For 'event.emit_custom', the `exec` function runs custom JavaScript logic to look up listeners on a scene's event bus and execute them with the provided payload.

### Executing 'event.emit_custom'
1. The `exec(ctx)` method is called when the node is executed.
2. It retrieves the event bus (`bus`) and the set of listeners (`set`) corresponding to the node's 'name' input from the context.
3. If listeners exist (`if (${set})`), it iterates over them and calls each listener function with the payload from the 'payload' input.
4. Finally, it calls `ctx.emitExec('exec')` to signal the completion of the node's execution.

## Changing it
### Adding a new standard event node
1. Define a new object conforming to `VsNodeDef` structure (type, category, inputs, outputs, event).
2. Add this new object to the `EVENT_NODES` array in `src/editor/visual-script/nodes/event-nodes.ts`.
3. Ensure the corresponding event method exists on the target system/object.

### Modifying 'event.on_custom' behavior
1. Change the logic inside the `specialize(node)` function within the 'event.on_custom' definition.
2. Update the logic to correctly read and trim the 'name' from `node.values['name']`.

## Contracts & pitfalls
- The `event.emit_custom` execution relies on the context (`ctx`) having access to `this.scene as any?.__vsEvents` being a `Map<string, Set<(p: any) => void>>`.
- The 'event.on_custom' node's label customization depends on the 'name' setting being present and non-empty.
- All event nodes are defined as `single: true`.
- The 'event.update' node specifically requires the 'elapsed' output port to be correctly populated by the runtime environment.

## Configuration
No configuration.
