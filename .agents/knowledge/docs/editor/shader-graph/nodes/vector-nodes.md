# Vector Nodes (`src/editor/shader-graph/nodes/vector-nodes.ts`)

This file defines several predefined vector manipulation nodes used within the shader graph editor, including splitting, combining, normalizing, reflecting, crossing, and rotating vectors.

## Look here to
- add a new vector operation node to the shader graph
- modify the default values for the `vector.cross` node inputs
- change the implementation of the `vector.reflect` node calculation
- adjust the default input types for vector nodes like `vector.split`
- find the definition for the `vector.rotate_2d` node

## Not here
- The definition of `NodeDef` structure: found in [./node-definition.md](/editor/shader-graph/nodes/node-definition.md).
- The list of all available vector nodes: exported as `VECTOR_NODES`.

## How it works
### Defining Vector Nodes
1. The file defines several constant objects (`SPLIT`, `COMBINE`, `NORMALIZE`, `REFLECT`, `CROSS`, `ROTATE`), each conforming to the `NodeDef` structure.
2. Each node definition specifies its `type`, `category`, `labelKey`, input/output structures, and an `emit` function.
3. The `emit` function uses `ctx.temp()` and `ctx.input()` to generate the shader code string for that specific node's operation.
4. All defined nodes are collected and exported in the `VECTOR_NODES` array.

## Changing it
### Adding a new vector node (e.g., Dot Product)
1. Define a new constant object following the structure of `SPLIT` or `NORMALIZE`, ensuring it has a unique `type` and `labelKey`.
2. Implement the node's logic within the `emit` function, utilizing `ctx.input()` to reference inputs.
3. Add the new node constant to the `VECTOR_NODES` export array.

## Contracts & pitfalls
- The `emit` function must return an object matching the node's defined outputs, where values are strings representing shader code fragments.
- Inputs rely on context (`ctx`) to resolve values; ensure `ctx.input()` calls match the expected input IDs.
- `REFLECT` node implicitly relies on an external `i.viewDir` and `i.normal` context variables.
- `ROTATE` node uses specific mathematical functions (`mat2`, `cos`, `sin`) which must be available in the shader environment.

## Configuration
No configuration.
