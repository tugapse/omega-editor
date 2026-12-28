# Graph Order Compiler (`src/editor/shader-graph/compiler/graph-order.ts`)

This file provides utilities for determining the execution order of nodes within a shader graph, detecting cycles, and mapping links to their input ports.

## Look here to
- How do I get a list of all links keyed by the node and port they feed into?
- What is the correct execution order of nodes starting from a specific output node?
- How can I check if adding a new link between two nodes would create a cycle?
- How is the `NodeOrder` interface structured for cycle detection results?

## Not here
- The definition of `GraphLink`, `GraphNode`, or `ShaderGraph` themselves are defined in [../model/graph-types.md](/src/editor/shader-graph/model/graph-types.md).
- The core cycle detection logic used by `wouldCycle` is imported from [../../node-graph/model/graph-order.md](/src/node-graph/model/graph-order.md).

## How it works
### Calculating links by input
1. Iterate over every `l` in `graph.links`.
2. For each link, create a map entry where the key is `${l.to.node}:${l.to.port}` and the value is the link `l`.

### Determining node execution order
1. Initialize `byId` map from `graph.nodes` and `sources` map to track incoming links for each node.
2. Start the recursive `visit(rootId)` function.
3. Inside `visit(id)`:
    a. If `cycle` is populated or `state.get(id)` is 'done', return immediately.
    b. If `state.get(id)` is 'visiting', a cycle is detected: set `cycle` to the path segment starting at `id` and return.
    c. Set `state.set(id, 'visiting')` and push `id` onto `path`.
    d. Recursively call `visit(from)` for every node `from` listed in `sources.get(id)`.
    e. Pop `id` from `path` and set `state.set(id, 'done')`.
    f. If the node exists in `byId`, push the corresponding `GraphNode` to the `order` array.
4. After `visit(rootId)` completes, return `{ order, cycle }` if `cycle` is empty, otherwise return `{ order: [], cycle }`.

### Checking for cycles on a new link
1. Call `wouldCycleInLinks(graph.links, from, to)` to determine if linking `from` to `to` would close a cycle.

## Changing it
### Modifying the node execution order calculation
1. Adjust the logic within the `visit` function in `orderFrom` if the traversal logic needs to change (e.g., changing dependency direction).
2. Ensure that the initialization of `sources` correctly captures all incoming links from `graph.links`.
3. Verify that the return structure of `orderFrom` (the `NodeOrder` interface) is compatible with downstream consumers.

### Changing how links are mapped to inputs
1. Modify the logic inside `linksByInput` if the key format `${l.to.node}:${l.to.port}` needs alteration.
2. Ensure that the `GraphLink` structure used in `graph.links` remains consistent with the expected input structure.

## Contracts & pitfalls
- The `orderFrom` function only returns nodes reachable from `rootId`; nodes not reachable are omitted from the `order`.
- If a cycle is detected in `orderFrom`, the returned `order` array will be empty.
- `wouldCycle` relies entirely on the correctness of `wouldCycleInLinks` from [../../node-graph/model/graph-order.md](/src/node-graph/model/graph-order.md).
- The `sources` map construction assumes that all nodes referenced in `graph.links` exist in `graph.nodes` (checked via `if (!byId.has(l.from.node)) continue;`).

## Configuration
No configuration.
