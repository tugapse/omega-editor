# List Nodes (`editor/visual-script/nodes/list-nodes.ts`)

This file defines the static collection of available list manipulation nodes used within the visual scripting environment.

## Look here to
- Add a new list operation node (e.g., list insertion or filtering).
- Modify the default behavior or output types of existing list nodes like `list.get`.
- Change the label or category associated with a specific list node type.
- Update the JavaScript expression logic (`eval`) for any existing list node.

## Not here
- The definition of a single node structure: this is handled by `VsNodeDef` in [./vs-node-definition.ts](/editor/visual-script/nodes/vs-node-definition.md).
- The mechanism for rendering or displaying these nodes in the UI.

## How it works
### Defining the List Node Set
1. The constant `LIST_NODES` is initialized as an array of `VsNodeDef` objects.
2. Each object in the array defines a specific list operation (e.g., `list.length`, `list.get`).
3. For each node, the `eval` function is provided, which takes a context object (`ctx`) and returns an object containing the evaluated result, which is a string representing JavaScript code to be executed later.

## Changing it
### Adding a new list operation node
1. Define a new object adhering to the `VsNodeDef` structure.
2. Set the `type` (e.g., 'list.new_op'), `category`, and `labelKey`.
3. Define the required `inputs` and expected `outputs`.
4. Implement the `eval` function, ensuring it correctly accesses inputs via `ctx.input('input_id')` and returns the desired result string.
5. Add the new node definition to the `LIST_NODES` array.

## Contracts & pitfalls
- The `eval` function must return an object where keys match the `outputs` IDs, and values are strings containing valid JavaScript expressions that reference inputs via `ctx.input('input_id')`.
- Input types (`list`, `number`, `any`) dictate how the expression logic should handle the data passed into the node.
- The `list.get` node defaults the `index` input to `[0]`; this default must be respected if no index is provided.

## Configuration
No configuration.
