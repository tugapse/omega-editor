# Graph Order Compiler (`src/editor/shader-graph/compiler/graph-order.ts`)

This file provides utilities for determining the execution order of nodes within a ShaderGraph, specifically handling topological sorting and cycle detection.

## Look here to
- determine the execution order of nodes starting from specific output nodes (`rootIds`)
- check if adding a new link between two nodes would create a cycle in the graph
- map all graph links to their target node and port for quick lookup

## Not here
- the definition of `ShaderGraph` or `GraphNode` (see `../model/graph-types`)
- the specific implementation of cycle detection logic used by `wouldCycleInLinks` (see `../../node-graph/model/graph-order`)

## How it works
### Calculating execution order from roots
1. Initialize `byId` map from `graph.nodes` and `sources` map from `graph.links`, mapping each node to its predecessors.
2. Initialize state tracking (`state`) and path tracking (`path`).
3. Iterate over provided `rootIds` and call `visit(id)` for each.
4. The `visit(id)` function performs a depth-first traversal:
    a. If the node is already 'done' or a cycle is already detected, return.
    b. If the node is 'visiting', a cycle is found; record the cycle in `cycle` based on the current `path` and return.
    c. Mark node as 'visiting', push to `path`.
    d. Recursively call `visit(from)` for all predecessors (`from`) listed in `sources.get(id)`.
    e. Pop from `path`, mark node as 'done'.
    f. If the node exists in `byId`, push the corresponding `GraphNode` to the `order` array.
5. If `cycle` is populated after all calls, return `{ order: [], cycle }`; otherwise, return `{ order, cycle: [] }`.

### Checking for cycle on link addition
1. Call `wouldCycleInLinks(graph.links, from, to)` to check if linking `from` to `to` would close a cycle, based on existing links.

## Changing it
### Modifying the traversal logic for `orderFrom`
1. Adjust the traversal logic within `visit` if different predecessor processing is required.
2. Ensure that the logic correctly handles the initial state setup using `byId` and `sources`.
3. If cycle detection needs to be more granular, modify how `cycle` is populated from `path.slice(path.indexOf(id))`.

## Contracts & pitfalls
- `orderFrom` only includes nodes reachable by traversing backward (following predecessors) from the provided `rootIds`. Nodes not reached are excluded from the resulting `order`.
- If a cycle is detected, `orderFrom` returns an empty `order` array, and the cycle path is provided in `cycle`.
- `wouldCycle` relies entirely on the correctness of `wouldCycleInLinks` from `../../node-graph/model/graph-order`.
- The `sources` map construction assumes that all nodes referenced in `graph.links` are present in `graph.nodes` (checked via `byId.has(l.from.node)`).

## Configuration
No configuration.
