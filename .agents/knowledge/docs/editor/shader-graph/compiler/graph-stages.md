# Graph Stages Compiler (`src/editor/shader-graph/compiler/graph-stages.ts`)

This file determines which nodes in a shader graph execute during the vertex stage versus the fragment stage based on how their outputs are consumed.

## Look here to
- determine which nodes run for each vertex versus each pixel in a shader graph
- find the set of nodes that feed into a specific output node
- check if a node definition requires pixel-level execution (scene, lighting, etc.)
- understand the difference between `VERTEX_PORT` and other output ports

## Not here
- The definition of a `ShaderGraph` or `NodeDef` structure ([../model/graph-types.md](/src/editor/shader-graph/model/graph-types.md) and [../nodes/node-definition.md](/src/editor/shader-graph/nodes/node-definition.md)).
- The logic for traversing the graph structure itself, other than the `upstream` helper.

## How it works
### Determining Vertex and Fragment Stages
1. `stagesOf` is called with a `graph` and an `outputId`.
2. It filters `graph.links` to find all links (`into`) pointing to the `outputId`.
3. It identifies nodes feeding the vertex offset by filtering links where `l.to.port === VERTEX_PORT` and calls `upstream` with these source nodes to build the `vertex` set.
4. It identifies nodes feeding the fragment stage by filtering links where `l.to.port !== VERTEX_PORT` and calls `upstream` with these source nodes to build the `fragment` set.
5. The `outputId` itself is added to the `fragment` set.
6. The function returns the `GraphStages` object containing both sets.

### Checking Pixel Execution
1. `pixelOnly` is called with a `NodeDef`.
2. It checks if the node's `category` is 'scene' or 'lighting', or if `def.readsScene`, `def.litOnly`, or `def.pixelOnly` are true.
3. It returns `true` if any of these conditions are met.

## Changing it
### Modifying Vertex/Fragment Stage Assignment
1. Adjust the logic within `stagesOf` to change how links are filtered based on `l.to.port`.
2. If changing the definition of `VERTEX_PORT`, update the constant `VERTEX_PORT` definition.
3. Ensure that any downstream consumers of `GraphStages` are updated to handle the new stage partitioning logic.

### Changing Pixel-Only Node Criteria
1. Modify the conditions inside `pixelOnly` to include or exclude specific node categories or properties.
2. Update any documentation or tests that rely on the current definition of pixel-only execution.

## Contracts & pitfalls
- `upstream` relies on the graph structure being acyclic for predictable traversal, though the implementation uses a `seen` set to prevent infinite loops.
- `stagesOf` assumes that the `outputId` is a valid node within the `graph`.
- The `fragment` set always includes the `outputId` itself, regardless of its input ports.

## Configuration
No configuration.
