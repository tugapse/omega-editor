# TreeView (`src/editor/scene/tree/tree-view.ts`)

This file provides static utility methods for traversing, filtering, and extracting ID ranges from hierarchical node structures, specifically for rendering a tree view.

## Look here to
- how to generate a flat list of nodes from a hierarchy while respecting collapse states
- how to search for nodes whose names match a query string within the tree structure
- how to get a sequential list of node IDs between two specific nodes in screen order
- what the `ListedNode` interface represents when traversing the tree

## Not here
- The definition of a single node structure: see [./scene-node.md](/editor/scene/tree/scene-node.md)
- The actual data type `T` held by the nodes: this is generic and defined externally.

## How it works
### Listing nodes recursively
1. `TreeView.listed` iterates over the input `nodes` array.
2. For each `node`, it is added to the `out` array with the current `parentId`.
3. If the `node` has children and the `isCollapsed` predicate returns false for the node, `TreeView.listed` is recursively called on `node.children`, passing `node.id` as the new `parentId`.
4. The accumulated `out` array is returned.

### Filtering nodes by name
1. `TreeView.filter` first trims and lowercases the input `query`. If empty, the original `nodes` array is returned immediately.
2. It iterates over the `nodes`. For each node, it recursively calls `TreeView.filter` on its children to get `children`.
3. A node is included in the `result` if its `node.name` (lowercased) includes the query OR if the recursive call returned any matching children.
4. If the node is included, its children property is set to the filtered children array only if that array is non-empty; otherwise, it is set to `undefined`.

### Finding IDs between two nodes
1. `TreeView.between` uses `findIndex` on the input `listed` array to locate the indices (`a` and `b`) corresponding to `fromId` and `toId`.
2. If either index is not found (less than 0), an empty array is returned.
3. The start and end indices are determined by ensuring `start` is less than or equal to `end`.
4. `listed.slice(start, end + 1)` extracts the relevant subset, and `.map((l) => l.node.id)` extracts the IDs into the final array.

## Changing it
### Modifying the collapse logic for `TreeView.listed`
1. Modify the `isCollapsed` predicate passed to `TreeView.listed` to change traversal behavior.
2. If the traversal logic needs to change fundamentally (e.g., always show all children regardless of the predicate), modify the recursive call condition: `if (node.children?.length && !isCollapsed(node))`.

### Changing how `TreeView.filter` handles matching
1. To change the matching criteria (e.g., match on ID instead of name), modify the condition: `node.name.toLowerCase().includes(q) || children.length`.
2. If the requirement is to only include nodes that match the query *and* have matching children, adjust the inclusion logic in the loop.

## Contracts & pitfalls
- `TreeView.listed` relies on `isCollapsed` accurately reflecting the desired view state; an incorrect predicate will yield an incorrect flat list.
- `TreeView.filter` modifies the structure of the returned nodes by potentially replacing `children` with a filtered subset or `undefined`.
- `TreeView.between` assumes that if `fromId` or `toId` are present in the `listed` array, they are unique by ID.
- The `ListedNode` structure requires `node` to be a valid `TreeNode` instance from the hierarchy.

## Configuration
No configuration.
