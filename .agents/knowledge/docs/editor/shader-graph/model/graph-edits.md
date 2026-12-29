# Graph Edits (`src/editor/shader-graph/model/graph-edits.ts`)

This file provides pure functions for performing immutable modifications on a `ShaderGraph`, such as adding, moving, removing nodes, connecting/disconnecting ports, and cloning/pasting graph segments.

## Look here to
- implement a feature to add a new node type to an existing graph
- change how node positions are updated when moving nodes using `moveNodes`
- modify the logic for determining if a connection is valid using `connect`
- implement a way to copy a subset of nodes and links into a `GraphClip`
- adjust the behavior when `removeNodes` encounters nodes that are marked as permanent
- alter the ID generation sequence when pasting a clip using `pasteClip`

## Not here
- The definition of a node or graph structure: found in `./graph-types`.
- The logic for determining if two ports can connect: found in `./port-types` (`canConnect`).
- The registry lookup for node definitions: found in `../nodes/node-registry` (`NodeRegistry`).
- The algorithm to detect cycles in the graph: found in `../compiler/graph-order` (`wouldCycle`).

## How it works
### Adding a Node
1. Check `NodeRegistry.get(type)` to get the definition.
2. If the definition is missing or if the type is marked as single and the graph already has one, return `null`.
3. Generate a new unique ID using `freshId('n', graph.nodes.map((n) => n.id))`.
4. Create a new `GraphNode` instance.
5. Return a new `ShaderGraph` containing the added node and the node's ID.

### Moving Nodes
1. Iterate over `graph.nodes`.
2. For each node whose ID is in the provided `ids` set, create a new node instance with coordinates offset by `dx` and `dy` (rounded).
3. Return a new `ShaderGraph` with the updated nodes.

### Removing Nodes
1. Filter the input `ids` to create a `gone` set, excluding nodes whose types are marked as permanent in `NodeRegistry`.
2. Use `groupsWithout(graph.groups, gone)` to filter out groups containing removed nodes.
3. Filter `graph.nodes` to exclude nodes in `gone`.
4. Filter `graph.links` to exclude links where either the `from` or `to` node is in `gone`.
5. Return a new `ShaderGraph` containing the filtered nodes, links, and optionally, the filtered groups.

### Connecting Ports
1. Locate the `fromNode` and `toNode` using the provided `PortRef`s.
2. Retrieve the specific `fromPort` and `toPort` using `NodeRegistry.forNode`.
3. Check for immediate refusals: if ports are missing, return `{ refused: 'unknown' }`. If nodes are the same, return `{ refused: 'same_node' }`.
4. Determine `fromType` and `toType`, handling dynamic ports by looking up types in the provided `types` map.
5. Check connectivity using `canConnect(fromType, toType)`; if false, return `{ refused: 'types' }`.
6. Create a copy of the graph, removing any existing link targeting `toPort`.
7. Check for cycles using `wouldCycle(others, from.node, to.node)`; if true, return `{ refused: 'cycle' }`.
8. Generate a new unique link ID using `freshId('l', graph.links.map((l) => l.id))`.
9. Return a new `ShaderGraph` containing the added link.

### Pasting a Clip
1. Identify all existing node IDs in the current graph (`taken`).
2. Map each node in the `clip` to a new node, generating a unique ID using `freshId('n', [...taken, ...rename.values()])` and applying the offset (`dx`, `dy`).
3. Map each link in the `clip` to a new link, generating a unique ID using `freshId('l', linkIds)` and mapping the old node IDs to the new IDs using the `rename` map.
4. Map each group in the `clip` to a new group, generating a unique ID using `freshId('g', groupIds)` and mapping node IDs.
5. Combine the new nodes, links, and groups with the existing graph state.
6. Return the new `ShaderGraph` and an array of the newly created node IDs.

## Changing it
### Modifying Node Removal Logic
1. Change the condition inside `removeNodes` that filters `gone` nodes to alter which nodes are considered "removable."
2. Ensure that any downstream logic relying on the `gone` set respects the new filtering criteria.

### Changing Connection Validation
1. Modify the `canConnect` function (in `./port-types`) or adjust how `fromType` or `toType` are resolved within `connect` if the port typing logic needs updating.
2. If changing dynamic port resolution, ensure the `types` map passed to `connect` is correctly populated by the caller.

### Altering Clip Pasting Behavior
1. Adjust the ID generation logic within `pasteClip` by modifying the arguments passed to `freshId` to change the seeding sequence.
2. If the offset calculation needs to change, modify the addition of `dx` and `dy` in the node mapping step.

## Contracts & pitfalls
- All modification functions (`addNode`, `moveNodes`, `removeNodes`, `connect`, `disconnect`, `setValue`, `copyNodes`, `pasteClip`) are pure; they must return a new `ShaderGraph` instance and never mutate the input graph.
- `connect` relies on the caller providing a complete and accurate `types` map for dynamic ports; failure to do so defaults to 'float' for the 'to' port if the port is dynamic.
- `removeNodes` explicitly preserves nodes whose types are marked as permanent in `NodeRegistry`.
- `pasteClip` relies on `freshId` to generate unique IDs across all operations; collision handling is managed by the ID generation sequence.

## Configuration
No configuration.
