# Scene Tree View (`src/editor/components/scene-tree/tree-view.ts`)

This file provides utility functions for traversing, filtering, and extracting IDs from hierarchical node structures, specifically for rendering a scene tree view.

## Look here to
- Implement recursive traversal logic to generate a flat list of visible nodes based on a collapse function.
- Filter a tree structure to only include nodes whose names match a specific query string.
- Determine the sequence of node IDs between two specified nodes in the rendered tree order.
- Modify how collapsed nodes are handled during tree traversal.

## Not here
- The definition of a single node structure: this relies on `TreeNode` from [editor/components/scene-tree/scene-node.md](/editor/components/scene-tree/scene-node.md).
- The actual rendering logic of the tree view.

## How it works
### Generating Listed Nodes
1. `listedNodes` iterates through the input `nodes`.
2. For each `node`, it is added to the output list (`out`) with the current `parentId`.
3. If the `node` has children and the `isCollapsed` predicate returns false for the node, `listedNodes` recursively calls itself on the children, passing the current `node.id` as the new `parentId`.
4. The accumulated list `out` is returned.

### Filtering the Tree
1. `filterTree` first trims and lowercases the input `query`. If the query is empty, the original `nodes` are returned immediately.
2. It iterates through the input `nodes`. For each node, it recursively calls `filterTree` on its children.
3. A node is included in the `result` if its name (lowercased) includes the query OR if its filtered children list (`children`) is non-empty.
4. If included, the node is pushed to `result`, ensuring its children property is set to the filtered children list if they exist.

### Extracting IDs Between Nodes
1. `idsBetween` finds the indices (`a` and `b`) of `fromId` and `toId` within the provided `listed` array using `findIndex`.
2. If either ID is not found (index is -1), an empty array is returned.
3. The start and end indices are determined by ensuring `start` is less than or equal to `end`.
4. The slice of `listed` from `start` to `end + 1` is taken, and the `node.id` of each element is mapped to form the final ID array.

## Changing it
### Modifying Tree Traversal Logic
1. Change the logic inside `listedNodes` to alter when recursion occurs (e.g., change the condition `!isCollapsed(node)`).
2. If the contract of `parentId` needs to change, update the signature and usage of `listedNodes`.

### Altering Filtering Behavior
1. Modify the condition in `filterTree` to change how matching is determined (e.g., change `includes(q)` to `startsWith(q)`).
2. If the requirement changes to only include nodes if *both* the node name and all children match, modify the logic within the `if` statement in `filterTree`.

## Contracts & pitfalls
- `listedNodes` relies on the `isCollapsed` function correctly determining visibility; if it returns true for a node, its children are skipped entirely.
- `filterTree` performs case-insensitive matching on node names.
- `idsBetween` assumes the `listed` array is already correctly ordered according to the desired screen order.
- If `fromId` or `toId` are not present in the `listed` array, `idsBetween` returns an empty array without error.

## Configuration
No configuration.
