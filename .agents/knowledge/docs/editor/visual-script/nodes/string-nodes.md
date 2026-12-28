# String Nodes (`editor/visual-script/nodes/string-nodes.ts`)

This file defines the static collection of available string manipulation nodes for the visual scripting system.

## Look here to
- Add a new string operation node type to the visual script editor.
- Modify the input types or default values for existing string nodes like `string.concat`.
- Change the evaluation logic for how string concatenation or type casting occurs in a node.
- Update the category or label key for any string node definition.

## Not here
- The definition structure for a node itself: handled by [editor/visual-script/nodes/vs-node-definition.md](/editor/visual-script/nodes/vs-node-definition.md).
- The execution context (`ctx`) used during node evaluation.

## How it works
### Defining String Nodes
1. The constant `STRING_NODES` is initialized as an array of `VsNodeDef` objects.
2. Each object in the array defines a specific string operation node (e.g., `string.concat` or `string.to_string`).
3. For each node, inputs are defined with types and defaults, and outputs are defined with types.
4. The `eval` function for each node is provided, which takes a context (`ctx`) and returns an object containing the evaluated output(s).

## Changing it
### Adding a new string node
1. Define a new object conforming to `VsNodeDef` structure.
2. Assign a unique `type` and appropriate `category` (e.g., 'string').
3. Define required `inputs` with their `id`, `labelKey`, `type`, and `default`.
4. Define the resulting `outputs` with their `id`, `labelKey`, and `type`.
5. Implement the `eval` function, ensuring it correctly uses `ctx.input('input_id')` to access input values and returns the result in the expected output format.

## Contracts & pitfalls
- The `eval` function must return an object whose keys match the output IDs defined in the node definition.
- Input types (`string`, `any`) dictate how the context handles the data, but the `eval` function must handle the actual data transformation logic.
- The `eval` function relies on the context (`ctx`) providing the correct input values via `ctx.input('id')`.

## Configuration
No configuration.
