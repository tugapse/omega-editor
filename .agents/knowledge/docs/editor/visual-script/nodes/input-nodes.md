# Input Nodes (`editor/visual-script/nodes/input-nodes.ts`)

This file defines the static array of all available input nodes used within the visual scripting editor, providing definitions for keyboard, mouse, and game action inputs.

## Look here to
- find the definition for a new input node type (e.g., adding a gamepad input)
- see how the `eval` function constructs the resulting expression for an input node
- determine the default values for input ports on existing nodes like `input.key_down`
- check which external systems (`Keyboard`, `Mouse`, `InputSystem`) are accessed by input nodes

## Not here
- The definition of `VsNodeDef` itself, which is imported from `./vs-node-definition`.
- The actual implementation of the imported systems like `Keyboard` or `InputSystem`.

## How it works
### Defining Input Nodes
1. The constant `INPUT_NODES` is initialized as a `readonly VsNodeDef[]`.
2. Each element in this array represents a specific input node type (e.g., `input.key_down`).
3. For each node, the `eval(ctx)` function is executed, which uses `ctx.useImport()` to load necessary system libraries (`Keyboard`, `Mouse`, or `InputSystem`).
4. The function then returns an object containing the resulting expression string, referencing the input port values via `ctx.input('port_id')` (e.g., `{ down: \`Keyboard.isKeyDown(${ctx.input('key')})\` }`).

## Changing it
### Adding a new input node
1. Define the new node structure, including its `type`, `category`, and `labelKey`.
2. Define the required input ports (e.g., `id`, `labelKey`, `type`, `default`).
3. Implement the `eval(ctx)` function, ensuring `ctx.useImport()` calls the correct system library (e.g., `InputSystem`).
4. Add the new node object to the `INPUT_NODES` array in `editor/visual-script/nodes/input-nodes.ts`.

## Contracts & pitfalls
- The `eval` function relies on the context (`ctx`) having access to the specified imported systems (`Keyboard`, `Mouse`, `InputSystem`).
- Input port types (`string`, `number`, etc.) dictate how `ctx.input()` retrieves the value, which must match the expected usage in the generated expression string.
- The default values provided in the node definitions are used if no input is explicitly wired to the port.

## Configuration
No configuration.
