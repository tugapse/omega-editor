# SubgraphNode (`editor/shader-graph/user-nodes/subgraph-node.ts`)

This file constructs a `NodeDef` representation for a subgraph, allowing a complex graph structure to be treated as a single, inlineable node within a larger shader graph.

## Look here to
- How to define a new user node based on an existing `ShaderGraph` structure.
- Where to find the inputs and outputs exposed by a `ShaderGraph`.
- How to trigger the inline compilation of a subgraph when it is used in a larger graph context.
- What conditions must be checked when a subgraph node is emitted (`emit` function).

## Not here
- The definition of `NodeDef` itself (see `../nodes/node-definition`).
- The structure or contents of a `ShaderGraph` (see `../model/graph-types`).
- The logic for compiling or analyzing subgraphs (see `../compiler/subgraph-compiler`).

## How it works
### Creating the Subgraph Node Definition
1. Call `subgraphNodeDef` with the node's type, name, description, and the `ShaderGraph` it contains.
2. `subgraphPorts(graph)` is called to derive the exposed inputs and outputs from the `graph`.
3. The resulting `NodeDef` is constructed, containing the `graph` reference and the derived ports.
4. The `emit` function is defined: it iterates over input ports; if a port is of type `'texture'` and is not linked in the context (`ctx`), it calls `ctx.problem({ code: 'texture_not_linked' })`.
5. Finally, `inlineSubgraph(type, graph, ctx)` is called to return the compiled result.

## Changing it
### Modifying Texture Input Validation
1. Locate the `emit` function within `subgraphNodeDef`.
2. Adjust the condition `port.type === 'texture' && !ctx.linked(port.id)` to change which inputs trigger the texture linkage check.
3. Ensure the error code `'texture_not_linked'` is appropriate for the new validation logic.

## Contracts & pitfalls
- The `emit` function enforces that any input port of type `'texture'` must be linked in the context (`ctx`) when the subgraph is emitted, or a `'texture_not_linked'` problem is raised.
- The getters (`readsScene`, `litOnly`, `pixelOnly`) rely on `subgraphNeeds(graph)` to correctly reflect the requirements of the contained graph.
- The `label` defaults to `name` if `name` is falsy, otherwise it uses `type`.

## Configuration
No configuration.
