# ShaderGraph Model Types (`editor/shader-graph/model/graph-types.ts`)

This file defines the pure data structures representing a shader graph as it is stored in the `.shadergraph` document, including nodes, links, and grouping metadata.

## Look here to
- understand the structure of a `ShaderGraph` object loaded from a file
- determine the valid data types for connections between ports (`PortType`)
- see how node settings and unlinked inputs are stored (`NodeValue`)
- find the definition for a single node within the graph (`GraphNode`)
- know how to represent a connection between two specific ports (`GraphLink`)

## Not here
- The logic for compiling this data into the engine's `CompiledShaderGraph`
- The specific implementation details of the node registry (e.g., what "math.add" means)
- The canvas coordinate system logic for positioning nodes
- The definition of the `GraphNode` type itself (only the structure is here)

## How it works
### Defining the Graph Structure
1. The `ShaderGraph` interface aggregates the entire graph structure, containing an array of `GraphNode`s, an array of `GraphLink`s, and an optional array of `GraphGroup`s.
2. `GraphNode` instances hold the node's unique `id`, its `type` (referencing the node registry), its canvas position (`x`, `y`), and its configuration/input values stored in `values`.
3. `GraphLink` instances define data flow by referencing two specific ports using `PortRef`s (one `from` output, one `to` input).
4. `GraphGroup`s provide organizational context by listing the `id`s of the nodes they contain.

## Changing it
### Modifying Data Flow Types
1. Update the `PortType` union to include a new data type (e.g., 'color').
2. Ensure any consuming code that reads `PortType` handles the new type.
3. If the new type requires different serialization logic, update the corresponding serialization/deserialization logic elsewhere.

### Adjusting Node Value Storage
1. Change the allowed types within `NodeValue` (e.g., from `number[] | string` to include `boolean`).
2. Update the logic that populates the `values` field in `GraphNode` to correctly handle the new type.

## Contracts & pitfalls
- `GraphNode.id` must be unique within the `nodes` array of a `ShaderGraph`.
- A node can belong to at most one `GraphGroup`.
- `GraphLink` assumes the target port (`to.port`) is an input port that accepts a single connection.
- `GraphGroup.nodes` must only contain IDs present in the `ShaderGraph.nodes` array.

## Configuration
No configuration.
