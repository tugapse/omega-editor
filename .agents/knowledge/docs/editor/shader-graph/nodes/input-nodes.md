# Input Nodes (`src/editor/shader-graph/nodes/input-nodes.ts`)

This file defines the static definitions for various input nodes available within the shader graph, providing access to built-in mesh, time, and object data.

## Look here to
- Find the definition for the 'uv' input node and its GLSL source.
- See how the built-in 'vertex_color' node is structured and what it outputs.
- Determine the list of all available input nodes for the shader graph.
- Understand how to create a custom input node using the `input` helper function.

## Not here
- The definition of `GraphMeshInput` is in `omega-game-engine`.
- The structure of `NodeDef` and `PortDef` are defined in `./node-definition`.
- The `PortType` enumeration is located in `../model/graph-types`.

## How it works
### Defining a generic input node
1. Call `input(name, type, glsl, reads?)` to create a new node definition.
2. The `input` function constructs a `NodeDef` where the `emit` function returns an object containing the GLSL string for the specified output port.
3. If `reads` is provided, the `emit` function calls `ctx.reads(reads)` before returning the GLSL values.

### Defining the VERTEX_COLOR node
1. The constant `VERTEX_COLOR` is defined as a specific `NodeDef`.
2. Its `emit` function calls `ctx.reads('color')` to access the mesh color data.
3. It returns an object containing GLSL expressions for 'rgba', 'r', 'g', 'b', and 'a' derived from `i.color`.

### Populating INPUT_NODES
1. The `INPUT_NODES` array is constructed by calling `input()` for various built-in inputs (e.g., 'uv', 'time', 'position').
2. The pre-defined `VERTEX_COLOR` node is included in this array.

## Changing it
### Adding a new built-in input node
1. Call the `input()` function, providing the desired `name`, `type`, and the corresponding GLSL source string.
2. If the input requires specific mesh data to be read, pass the appropriate `GraphMeshInput` object as the fourth argument.
3. Add the resulting node definition to the `INPUT_NODES` array.

### Modifying the VERTEX_COLOR output
1. Locate the `VERTEX_COLOR` constant definition.
2. Modify the GLSL expressions within the `emit` function's return object to change how the color channels are exposed.

## Contracts & pitfalls
- The `input` function relies on the caller providing a valid `PortType` from `../model/graph-types`.
- The `VERTEX_COLOR` node assumes that the context (`ctx`) will have a 'color' property available when `ctx.reads('color')` is called.
- The GLSL strings provided to `input()` must correctly map to variables available in the shader context (e.g., `i.uv`, `i.time`).

## Configuration
No configuration.
