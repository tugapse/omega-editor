# TreeCollapseState (`editor/components/scene-tree/tree-collapse.ts`)

This file manages the collapsed state of nodes within the scene tree, determining which nodes are initially collapsed based on their size.

## Look here to
- How to set or retrieve the collapsed state for a specific node ID.
- What the default threshold is for automatically collapsing large nodes.
- How to toggle the collapsed state of a node programmatically.
- Where the logic for counting descendants resides.

## Not here
- The definition of a `TreeNode` structure itself (see `./scene-node`).
- The overall scene tree rendering logic.

## How it works
### Checking Node Collapse State
1. `isCollapsed(node)` is called: It checks if the node ID exists in the internal `byId` map.
2. If the ID is present, the stored boolean value is returned.
3. If the ID is not present, `descendantCount(node)` is called to count descendants.
4. The result of `descendantCount(node)` is compared against `TreeCollapseState.AUTO_COLLAPSE_DESCENDANTS` to determine if it should be collapsed by default.

### Calculating Descendant Count
1. `descendantCount(node)` is called recursively on a given `TreeNode`.
2. It iterates over `node.children` (or an empty array if null).
3. For each child, it adds 1 (for the child itself) plus the result of recursively calling `descendantCount(c)` on that child.

## Changing it
### Adjusting Auto-Collapse Threshold
1. Modify `TreeCollapseState.AUTO_COLLAPSE_DESCENDANTS` within `TreeCollapseState`.
2. This change affects the default behavior of `isCollapsed` when a node's state is not explicitly set.

### Changing Collapse State Logic
1. Modify the logic inside `isCollapsed(node)` to change how the default collapse is determined (e.g., changing the comparison operator or the fallback logic).
2. If the logic relies on external data, ensure that the data source feeding into `TreeCollapseState` is updated accordingly.

## Contracts & pitfalls
- `isCollapsed` relies on `descendantCount` being accurate for the current tree structure.
- The `byId` map stores the explicit state, overriding the automatic collapse logic for that specific node ID.
- `descendantCount` assumes `node.children` is either an array or null/undefined; it handles null by defaulting to an empty array in the reduce call.

## Configuration
No configuration.
