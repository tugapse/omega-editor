# TreeCollapseState (`src/editor/scene/tree/tree-collapse.ts`)

This file manages and tracks the collapsed state of nodes within the scene tree, maintaining this state separately from the node components due to tree structure rebuilding.

## Look here to
- How to check if a specific node is collapsed, considering auto-collapse rules?
- Where is the logic to set or toggle the collapsed state for a node ID?
- How to determine the total number of descendants for a node to check auto-collapse?
- What is the default threshold for auto-collapsing large nodes?

## Not here
- The definition or structure of a node itself: defined in [editor/scene/tree/scene-node.md](/editor/scene/tree/scene-node.md).
- The overall scene tree management: this file only manages the collapse state, not the tree structure itself.

## How it works
### Checking collapse state
1. Call `isCollapsed(node)` on an instance of `TreeCollapseState`.
2. The method checks if the node's ID exists in `this.byId`.
3. If found, it returns the stored boolean state.
4. If not found, it calls `TreeCollapseState.descendantCount(node)` and returns true if the count exceeds `TreeCollapseState.AUTO_COLLAPSE_DESCENDANTS`.

### Toggling state
1. Call `toggle(node)` on an instance of `TreeCollapseState`.
2. This calls `isCollapsed(node)` to determine the current state.
3. It then calls `set(node.id, !current_state)` to flip the state in `this.byId`.

### Calculating descendants
1. Call `descendantCount(node)` statically.
2. It uses `reduce` over `node.children`.
3. For each child, it adds 1 (for the child itself) plus the result of recursively calling `TreeCollapseState.descendantCount(c)`.

## Changing it
### Adjusting the auto-collapse threshold
1. Modify the static field `TreeCollapseState.AUTO_COLLAPSE_DESCENDANTS` in `src/editor/scene/tree/tree-collapse.ts`.
2. Ensure any consuming code relies on this static value for its logic.

## Contracts & pitfalls
- The state stored in `this.byId` is independent of the node components and must be managed separately because the tree structure is rebuilt upon every scene change.
- `isCollapsed` relies on `node.id` being a unique identifier for the node.
- `descendantCount` assumes `node.children` is either an array or null/undefined, handling it via `node.children ?? []`.

## Configuration
No configuration.
