# Graph Types (`editor/node-graph/model/graph-types.ts`)

This file defines the pure data structures used to represent a node graph, including nodes, links, groups, and clips, for use in node-based editors.

## Look here to
- Define a new type of node or graph element for the editor.
- Understand the structure of a complete node graph document.
- Determine how to represent a selection or movable subset of nodes (GraphClip).
- Find the structure for linking an output port to an input port.

## Not here
- Logic for rendering nodes or graphs is not present here.
- The actual implementation or processing of a `NodeGraph` is handled elsewhere.

## How it works
### Defining a Node Graph
1. A `NodeGraph` is constructed containing an array of `GraphNode`s, an array of `GraphLink`s, and optionally an array of `GraphGroup`s.
2. A `GraphClip` is constructed similarly but represents a self-contained subset of nodes, links, and groups.

### Defining a Link
1. A `GraphLink` is created, requiring a unique `id`.
2. It specifies the source via a `PortRef` (which contains the `node` ID and `port` name).
3. It specifies the destination via a `PortRef` (which contains the `node` ID and `port` name).

## Changing it
### Adding a new graph element type
1. Define a new interface extending or mirroring `GraphNode<TValue>`.
2. Update any consuming logic that relies on the `type` string to recognize the new element.

## Contracts & pitfalls
- `GraphNode.id` must be unique within the graph.
- A node can belong to at most one `GraphGroup`.
- `PortRef` relies on the existence of the specified `node` and `port` within the graph structure.

## Configuration
No configuration.
