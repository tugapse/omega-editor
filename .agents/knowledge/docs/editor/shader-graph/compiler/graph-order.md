# Graph Order Compiler (`src/editor/shader-graph/compiler/graph-order.ts`)

This file provides utility functions for analyzing the dependency structure of a `ShaderGraph`, specifically determining execution order, identifying cycles, and mapping links by input port.

## Look here to
- determine the correct execution order of nodes leading up to a specific output node (`orderFrom`).
- check if adding a new link between two nodes would create a dependency cycle (`wouldCycle`).
- get a map of all links keyed by the target node and port (`linksByInput`).

## Not here
- the definition of a `ShaderGraph` or its constituent parts (`GraphNode`, `GraphLink`): defined in `../model/graph-types`.
- the logic for traversing the graph structure itself: handled within the functions here.

## How it works
### Determining execution order (`orderFrom`)
1. Build a map (`byId`) from node IDs to `GraphNode` objects and a map (`sources`) showing which nodes feed into each node.
2. Initialize state tracking (`state`) and path tracking (`path`).
3. Call the recursive `visit(rootId)` function starting from the specified `rootId`.
4. Inside `visit(id)`:
    a. If the node is already 'done' or if a cycle is already found, return.
    b. If the node is 'visiting', a cycle is detected; record the cycle in `cycle` and return.
    c. Mark node as 'visiting', add to `path`.
    d. Recursively call `visit` for all nodes listed in `sources.get(id)`.
    e. After recursion, remove from `path`, mark as 'done', and push the node to the final `order` array.
5. Return the `NodeOrder` containing the ordered nodes or the detected cycle.

### Checking for cycles (`wouldCycle`)
1. Build a map (`sources`) showing all nodes that feed into each target node.
2. Initialize a `seen` set and a `stack` starting with the `from` node.
3. While the `stack` is not empty:
    a. Pop an ID. If it equals `to`, return `true`.
    b. If the ID has been `seen`, continue.
    c. Add ID to `seen`, and push all nodes feeding into this ID (from `sources.get(id)`) onto the stack.
4. If the loop finishes without finding `to`, return `false`.

## Changing it
### Modifying cycle detection logic
1. Adjust the condition within `visit` in `orderFrom` if the definition of a cycle needs to change (e.g., allowing self-loops differently).
2. If changing cycle detection affects the resulting `order`, ensure downstream consumers of `NodeOrder` are updated.

### Changing how links are indexed
1. Modify the key construction within `linksByInput` if the desired indexing format (e.g., `node:port`) needs alteration.

## Contracts & pitfalls
- `orderFrom` assumes that if a cycle is present, the returned `order` array will be empty.
- `orderFrom` only includes nodes reachable from `rootId` following the dependency flow.
- `wouldCycle` relies on the `sources` map being correctly constructed from all `graph.links`.
- The `visit` function in `orderFrom` relies on the `state` map to prevent infinite recursion in non-cyclic graphs.

## Configuration
No configuration.
