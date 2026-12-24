# Input Nodes (`editor/shader-graph/nodes/input-nodes.ts`)

This file defines and exports the standard input nodes available within the shader graph, providing direct access to engine-provided pixel data like UV, time, and position.

## Look here to
- Add a new built-in input variable (e.g., camera depth) to the shader graph
- Modify the GLSL source code for an existing input like 'uv' or 'time'
- Change the type (`PortType`) associated with a specific input node
- Adjust the internal node type string used for recognition (e.g., `input.uv`)

## Not here
- The definition of `NodeDef` or `PortDef` structures ([./node-definition.md](/editor/shader-graph/nodes/node-definition.md)).
- The definition of available port types ([../model/graph-types.md](/editor/shader-graph/model/graph-types.md)).

## How it works
### Defining a single input node
1. The `input` function is called with a name, a `PortType`, and the corresponding GLSL string.
2. It constructs a `PortDef` for the output named 'out'.
3. It returns a `NodeDef` object, setting its type, category, labelKey, and an `emit` function that returns an object containing the GLSL value (`{ out: glsl }`).

### Exporting the standard set of input nodes
1. The `INPUT_NODES` constant is initialized as an array containing several calls to the `input` function.
2. Each call creates a specific node definition for engine inputs like 'uv', 'time', 'position', etc., and these are exported as a read-only array.

## Changing it
### Adding a new built-in input node
1. Call the `input` function with the desired name, `PortType`, and the GLSL string for the new input.
2. Add the resulting node definition to the `INPUT_NODES` array export.

## Contracts & pitfalls
- The GLSL string provided to `input` must match the expected input variable name in the engine's GLSL context (e.g., 'i.uv').
- The `PortType` used must correspond to a valid type defined in `../model/graph-types.ts`.
- The `emit` function must correctly return an object structured as `{ out: glsl }` for the node to function correctly in the graph evaluation.

## Configuration
No configuration.
