# Graph Order Logic (`src/editor/node-graph/model/graph-order.ts`)

This file provides the `wouldCycleInLinks` function, which determines if adding a specific directed link between two nodes would create a dependency cycle within an existing set of links.

## Look here to
- check if adding a new dependency link creates a cycle in the graph structure
- implement cycle detection logic for graph edges
- determine if `from` already depends on `to` given a set of existing links
- modify the cycle detection algorithm for performance or accuracy

## Not here
- The definition of `GraphLink`: defined in [./graph-types.md](/editor/node-graph/model/graph-types.md).
- The overall graph structure or node definitions.

## How it works
### Detecting Cycle
1. Initialize a `Map` named `sources` to map each node (`l.to.node`) to an array of nodes that depend on it (`l.from.node`).
2. Initialize a `Set` named `seen` and a `stack` initialized with the starting node `from`.
3. While the `stack` is not empty:
    a. Pop a node ID from the `stack`.
    b. If the popped ID equals `to`, return `true` (a cycle exists).
    c. If the ID is already in `seen`, continue to the next iteration.
    d. Add the ID to `seen`.
    e. Push all nodes that point to the current ID (retrieved from `sources.get(id)`) onto the `stack`.
4. If the loop finishes without finding `to`, return `false`.

## Changing it
### Adjusting Cycle Detection Logic
1. Modify the initial check `if (from === to) return true;` if self-loops should be permitted.
2. Change the initialization of `sources` if the dependency mapping needs to be different (e.g., mapping from `from` to `to` instead of the reverse).
3. Alter the traversal logic within the `while` loop if a different graph traversal strategy (e.g., BFS instead of DFS) is required.

## Contracts & pitfalls
- The function assumes `links` is a valid array of `GraphLink` objects.
- The function relies on the input nodes `from` and `to` existing within the nodes referenced in `links`.
- The traversal uses DFS implicitly via the stack; performance degrades with very deep or dense graphs.

## Configuration
No configuration.
