# Shader Graph Compiler Stages (`src/editor/shader-graph/compiler/graph-stages.ts`)

This file determines which nodes in a shader graph execute during the vertex stage versus the fragment (pixel) stage based on how their outputs are used.

## Look here to
- determine which nodes run for each vertex versus each pixel in a shader graph
- find the `VERTEX_PORT` used for vertex output offsets
- calculate the `GraphStages` (vertex and fragment node sets) for a given surface output
- check if a `NodeDef` is restricted to pixel-level operations like scene or lighting reads
- locate the specific vertex node of a graph using `vertexNodeOf`

## Not here
- the definition of a `ShaderGraph` or `NodeDef` structure ([../model/graph-types.md] or [../nodes/node-definition.md] if they were in the manifest)
- the specific logic for node execution or compilation itself
- the definition of `INTERPOLATE_NODE_TYPE` or `VERTEX_NODE_TYPE`

## How it works
### Calculating Stages for an Output
1. Identify all links (`into`) targeting the specified `outputId`.
2. Determine nodes that are "handed" (those of type `INTERPOLATE_NODE_TYPE`).
3. Calculate the `fragment` set by running `upstream` starting from links whose target port is *not* `VERTEX_PORT`, restricted by the "handed" nodes.
4. Identify the `moved` vertex node using `vertexNodeOf`.
5. Calculate the `vertex` set by running `upstream` starting from links targeting `VERTEX_PORT`, plus "handed" nodes that are in the `fragment` set, plus the `moved` node if it exists and is targeted by any link.
6. Add the `outputId` itself to the `fragment` set.
7. Return the resulting `{ vertex, fragment }` structure.

### Determining Pixel-Only Nodes
1. Call `pixelOnly` on a `NodeDef`.
2. Check if the `def.category` is 'scene' or 'lighting', or if `def.readsScene`, `def.litOnly`, or `def.pixelOnly` flags are true.

## Changing it
### Modifying Vertex/Fragment Stage Logic
1. Adjust the criteria within `stagesOf` to change which links contribute to the vertex or fragment sets.
2. If changing the logic for `upstream`, ensure the `starts` and `stops` parameters correctly capture the required node dependencies.
3. If changing how the `moved` node is included in the vertex set, update the conditional logic involving `moved` and `graph.links.some(...)`.

### Changing Pixel-Only Node Categories
1. Modify the conditions inside `pixelOnly` to include or exclude new categories or flags that should restrict a node to pixel execution.

## Contracts & pitfalls
- `upstream` relies on the graph structure (`graph.links`) being consistent for correct traversal.
- The calculation in `stagesOf` assumes that the `VERTEX_PORT` correctly separates vertex-specific data from pixel-specific data.
- The inclusion of the `moved` node in the vertex set depends on whether it has any incoming links, which might be a subtle dependency to verify.

## Configuration
No configuration.
