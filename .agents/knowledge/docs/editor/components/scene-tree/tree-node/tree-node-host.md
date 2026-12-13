# TreeNodeHost (`src/editor/components/scene-tree/tree-node/tree-node-host.ts`)

This file defines the contract (`TreeNodeHost`) that a tree structure must provide to its individual nodes, allowing nodes to interact with the tree context for operations like selection, collapsing, and handling drops.

## Look here to
- How do I implement the interface required by a tree node to interact with the tree structure?
- What are the specific events a node can report back to the tree, such as `nodeDropped` or `assetDropped`?
- Where is the `TREE_NODE_HOST` injection token defined for dependency injection?
- How do I check if a node is currently selected or collapsed using the host contract?

## Not here
- The definition of `TreeNode` itself, which is referenced by the host contract ([../scene-node.md](/editor/components/scene-tree/tree-node/scene-node.md)).
- The implementation details of how nodes are rendered or how drag-and-drop events are handled, only the contract is defined here.

## How it works
### Defining the Host Contract
1. The `TreeNodeHost<T>` interface defines the required methods and properties that any tree implementation must expose to its nodes.
2. This contract includes read-only properties like `forceExpanded` and `renamingId`, and methods for state manipulation (`toggleCollapsed`, `toggleHidden`, `toggleLocked`).
3. Event handlers like `nodeClicked`, `nodeDropped`, and `assetDropped` allow nodes to signal actions back to the tree context.
4. The `TREE_NODE_HOST` constant exports an `InjectionToken` to provide this contract via Angular's dependency injection system.

## Changing it
### Modifying Drop Behavior
1. Update the `NodeDrop<T>` or `AssetDrop<T>` interface if new drop positions or data fields are required.
2. Ensure the implementing class provides the necessary `nodeDropped` or `assetDropped` handler matching the new structure.
3. Verify that any consuming component correctly uses the `TREE_NODE_HOST` token to access the updated contract.

### Adding Tree State Querying
1. Add a new read-only property or method to the `TreeNodeHost<T>` interface (e.g., `isPinned(id: string): boolean`).
2. Update the implementation of the host provider to satisfy this new contract requirement.

## Contracts & pitfalls
- The contract assumes that nodes will call the tree directly via the host rather than propagating events up the hierarchy.
- The `forceExpanded` property implies that filtering logic outside this file controls the initial expanded state.
- The `renamingId` must be correctly managed (set to `null` upon cancellation) for the `renameDone` callback to function as expected.

## Configuration
No configuration.
