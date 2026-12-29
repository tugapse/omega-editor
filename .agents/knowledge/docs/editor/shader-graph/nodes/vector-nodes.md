# Vector Nodes (`src/editor/shader-graph/nodes/vector-nodes.ts`)

This file defines several predefined vector mathematical operations—such as splitting, combining, normalizing, reflecting, and rotating—as reusable nodes within the shader graph system.

## Look here to
- How to implement vector splitting and combining logic in the shader graph.
- Where to find the definition for vector reflection and refraction nodes.
- What the default inputs are for the `CROSS` and `ROTATE` nodes.
- How to add a new vector operation node to the graph system.

## Not here
- The definition of `NodeDef` itself, which is imported from `./node-definition`.
- The overall structure of the shader graph, which is managed elsewhere.

## How it works
### Defining Vector Nodes
1. The file defines several constant `NodeDef` objects (`SPLIT`, `COMBINE`, `NORMALIZE`, `REFLECT`, `CROSS`, `ROTATE`, `REFRACT`).
2. Each node definition specifies its `type`, `category`, `labelKey`, input/output structures, and an `emit` function.
3. The `emit` function constructs the shader code snippet for the node using context inputs (`ctx.input(...)`) and temporary variables (`ctx.temp(...)`).
4. Finally, all defined nodes are exported in the `VECTOR_NODES` array.

### Creating the Exported List
1. The `VECTOR_NODES` array is constructed by listing all defined node constants: `[SPLIT, COMBINE, NORMALIZE, REFLECT, CROSS, REFRACT, ROTATE]`.

## Changing it
### Adding a new vector operation node
1. Define a new constant `NodeDef` object following the structure of existing nodes (e.g., `const NEW_OP: NodeDef = {...}`).
2. Implement the `emit` function to correctly generate the shader code for the new operation using `ctx`.
3. Add the new constant to the `VECTOR_NODES` export array: `export const VECTOR_NODES: readonly NodeDef[] = [..., NEW_OP];`.

## Contracts & pitfalls
- Input types must match the expected shader types (`vec4`, `vec3`, `float`, `vec2`) defined in the node's `inputs` structure.
- The `emit` function must return an object matching the node's defined `outputs`.
- `REFLECT` node assumes the input direction `in` is the view direction mirrored by the normal, and the normal input `normal` is implicitly available via `i.normal`.
- `REFRACT` node uses a default refraction index of `1.33` if not provided, and includes a safeguard against division by zero (`max(..., 0.0001)`).

## Configuration
No configuration.
