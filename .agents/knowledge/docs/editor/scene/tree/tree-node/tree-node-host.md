# TreeNodeHost (`src/editor/scene/tree/tree-node/tree-node-host.ts`)

This file defines the contracts (`TreeNodeHost`, `NodeDrop`, `AssetDrop`) and the injection token (`TREE_NODE_HOST`) necessary for tree nodes to interact with and modify the parent tree structure.

## Look here to
- What interface must a tree node implement to receive drop events or interact with the tree structure?
- How do I define the possible positions when dropping a node or asset onto another node?
- Where is the injection token for providing the tree node host implementation?
- What are the specific methods required for a node to handle selection, collapsing, or renaming?

## Not here
- The definition of `TreeNode` itself: found in [../scene-node](/editor/scene/tree/tree-node/scene-node.md).
- The implementation of the host contract: provided via the `TREE_NODE_HOST` injection token.

## How it works
### Defining Drop Events
1. A drop event is structured by either `NodeDrop<T>` (for dragging a `TreeNode<T>` onto another) or `AssetDrop<T>` (for dropping an asset onto a `TreeNode<T>`).
2. Both interfaces require `draggedNode`/`assetId`, `targetNode`, and `dropPosition` (`"above"`, `"below"`, or `"inside"`).

### Implementing TreeNodeHost Contract
1. A component must implement `TreeNodeHost<T>` to gain access to tree manipulation methods.
2. Methods like `isSelected(id: string): boolean` or `toggleCollapsed(node: TreeNode<T>): void` are called by the tree structure to query or modify the state of nodes.
3. Event handlers like `nodeDropped(drop: NodeDrop<T>): void` are called when user interactions (drag/drop) occur on the node.

## Changing it
### Adding a new drop position
1. Update the `DropPosition` type to include the new string literal.
2. Update the signatures of `NodeDrop<T>` and `AssetDrop<T>` to reflect the new position.

### Adding a new state query method to TreeNodeHost
1. Add a new method signature to the `TreeNodeHost<T>` interface (e.g., `isDirty(id: string): boolean`).
2. Ensure the implementing class provides the concrete logic for this new method.

## Contracts & pitfalls
- Implementations of `TreeNodeHost<T>` must correctly handle the `forceExpanded` and `renamingId` properties as read-only state indicators.
- Event handlers (`nodeClicked`, `nodeDropped`, etc.) must adhere strictly to the provided `TreeNode<T>` and event object types.
- The `TREE_NODE_HOST` token is the required mechanism for dependency injection; direct instantiation is not supported.

## Configuration
No configuration.
