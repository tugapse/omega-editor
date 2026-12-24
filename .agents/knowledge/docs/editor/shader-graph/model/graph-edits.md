# Graph Edits (`src/editor/shader-graph/model/graph-edits.ts`)

This file provides pure functional operations for modifying a `ShaderGraph`, ensuring that each edit returns a new graph instance while preserving the original for history tracking.

## Look here to
- How do I add a new node of a specific type to the graph?
- What is the correct way to move a set of nodes by an offset?
- How should I remove nodes while ensuring single-output nodes are preserved?
- How do I establish a connection between two ports, handling type checking and cycle detection?
- Where can I find the function to copy a subset of nodes and their internal links?
- How do I paste a saved `GraphClip` into the current graph, ensuring new unique IDs are generated?

## Not here
- The definition of a node's type or its properties: defined in `./graph-types`.
- The logic for determining if two ports can connect: handled by `canConnect` in `./port-types`.
- The logic for detecting graph cycles: implemented in `wouldCycle` in `../compiler/graph-order`.
- The registry mapping node types to definitions: managed by `NodeRegistry` in `../nodes/node-registry`.

## How it works
### Adding a Node
1. Call `addNode(graph, type, x, y)`.
2. It checks `NodeRegistry.get(type)` for definition existence and if the type is single and already present in `graph.nodes`.
3. If valid, a new unique ID is generated using `freshId`.
4. A new `GraphNode` is created, and a new `ShaderGraph` is returned containing the added node.
5. If invalid, `null` is returned.

### Moving Nodes
1. Call `moveNodes(graph, ids, dx, dy)`.
2. It iterates over `graph.nodes`, updating the `x` and `y` coordinates for any node whose ID is present in the input `ids` set.
3. A new `ShaderGraph` with updated nodes is returned.

### Removing Nodes
1. Call `removeNodes(graph, ids)`.
2. It filters the input `ids` to determine which nodes (`gone`) are eligible for removal (i.e., not marked as 'single' in `NodeRegistry`).
3. It uses `groupsWithout` to filter out groups containing any removed nodes.
4. It returns a new `ShaderGraph` containing only nodes and links not associated with the removed IDs, and optionally includes the filtered groups.

### Connecting Ports
1. Call `connect(graph, from, to, types)`.
2. It finds the corresponding `fromPort` and `toPort` using `NodeRegistry.forNode`. If either is missing, it returns `{ refused: 'unknown' }`.
3. It checks if `from.node === to.node` (returns `{ refused: 'same_node' }`).
4. It resolves port types, checking if `canConnect(fromType, toType)` is true (returns `{ refused: 'types' }` if false).
5. It checks for cycles using `wouldCycle(others, from.node, to.node)` (returns `{ refused: 'cycle' }` if true).
6. If all checks pass, a new unique `GraphLink` is created, and a new `ShaderGraph` is returned with the added link.

### Copying Nodes
1. Call `copyNodes(graph, ids)`.
2. It filters `graph.nodes` to include only nodes whose IDs are in `ids` and which are not single-output nodes.
3. It filters `graph.links` to include only links where both the source and target nodes are in the selected set.
4. It filters `graph.groups` to include only groups where all constituent nodes are in the selected set.
5. A `GraphClip` containing the filtered nodes, links, and groups is returned.

### Pasting a Clip
1. Call `pasteClip(graph, clip, dx, dy)`.
2. It generates a mapping (`rename`) from old IDs to new, unique IDs for all nodes in the `clip`.
3. It creates new nodes, assigning them new IDs and applying the offset (`dx`, `dy`).
4. It iterates over `clip.links`, creating new links, mapping the old node IDs in `from` and `to` to their new IDs using `rename`.
5. It iterates over `clip.groups`, creating new groups, mapping the node IDs within them to their new IDs.
6. A new `ShaderGraph` is returned containing the original nodes/links/groups plus the newly pasted elements, along with an array of the new node IDs.

## Changing it
### Adding a new node type to the graph
1. Register the new node type definition in `NodeRegistry` (external to this file).
2. Ensure the new node type adheres to the constraints checked in `addNode` (e.g., if it's a single output, ensure the logic handles it correctly).
3. If the new node type has specific initial values, update the logic within `addNode` or provide a helper function if necessary.

### Modifying node movement behavior
1. Change the rounding behavior in `moveNodes` (e.g., change `Math.round` to `Math.floor` or remove it).
2. Ensure that any consuming systems relying on coordinate precision are updated to match the new rounding scheme.

### Altering link creation constraints
1. Modify the logic within `connect` to change how port types are resolved (e.g., changing the default fallback type from `'float'` to something else).
2. If the cycle detection logic needs to be bypassed or modified, the implementation of `wouldCycle` in `../compiler/graph-order` must be changed, as this file only calls it.

## Contracts & pitfalls
- All functions return a new `ShaderGraph` or a specific result type, adhering to functional immutability.
- `addNode` returns `null` if the node type is single and already exists; this is a hard constraint on graph state.
- `connect` relies on `NodeRegistry.forNode` succeeding; if a node ID in `from` or `to` does not exist in the graph, the connection fails with `{ refused: 'unknown' }`.
- `pasteClip` relies on `freshId` to generate globally unique IDs across the entire graph state, which is critical for subsequent operations.
- `removeNodes` explicitly preserves single-output nodes, which must be respected by any upstream logic that relies on the graph structure.

## Configuration
No configuration.
