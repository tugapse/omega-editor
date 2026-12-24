# ShaderGraph Model Types (`editor/shader-graph/model/graph-types.ts`)

This file defines the pure data structures used to represent a shader graph as it is stored in the editor's `.shadergraph` document, independent of the compiled engine representation.

## Look here to
- define the structure of a single node within the shader graph
- understand the relationship between nodes and inputs/outputs via links
- specify the data types that can flow along a connection between ports
- model a collection of nodes that must move together (GraphGroup)
- determine the overall structure of a saved shader graph file

## Not here
- the logic for compiling the graph into an engine format (this is handled by the compiler)
- the registry definitions for node types (e.g., "math.add")
- the rendering or canvas manipulation logic for positioning nodes

## How it works
### Defining the ShaderGraph structure
1. The `ShaderGraph` interface aggregates all components: an array of `GraphNode`s, an array of `GraphLink`s, and an optional array of `GraphGroup`s.
2. Each `GraphNode` holds its unique `id`, its `type` (referencing a node definition), its canvas position (`x`, `y`), and its configuration/input values (`values`).
3. `GraphLink` defines data flow by referencing a source (`from: PortRef`) and a destination (`to: PortRef`).
4. `PortRef` specifies which node (`node`) and which port (`port`) is involved in the link connection.
5. `GraphGroup` provides a named container (`title`) for a subset of nodes (`nodes: string[]`) that are treated as a unit for editing purposes.

## Changing it
### Adding a new data type to a port
1. Update the `PortType` union type in `GraphNode` to include the new type.
2. Ensure any consuming logic (e.g., the compiler) is updated to handle the new type.

### Modifying how node values are stored
1. Change the definition of `NodeValue` to allow for new types beyond `number[]` or `string`.
2. Update the `values` field within `GraphNode` to accommodate the new storage format.

## Contracts & pitfalls
- `GraphNode.id` must be unique within the graph.
- A node can belong to at most one `GraphGroup`.
- `GraphLink` assumes that the target port (`to.port`) has at most one incoming link.
- `GraphNode.values` must correctly map port/setting IDs to the defined `NodeValue` types.

## Configuration
No configuration.
