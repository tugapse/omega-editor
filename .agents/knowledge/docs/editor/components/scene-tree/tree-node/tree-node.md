# TreeNodeComponent (`src/editor/components/scene-tree/tree-node/tree-node.ts`)

This component renders an individual node within the scene tree, handling user interactions like selection, renaming, collapsing, and drag-and-drop operations.

## Look here to
- How to trigger a node rename sequence and what input handling is used?
- Where is the logic for determining if a node has children (`hasChildren`)?
- How are drag events processed to determine if a drop is 'above', 'below', or 'inside' the node?
- Which methods handle node clicks, double-clicks, and context menu activation?
- How does the component interact with the host component to execute actions like deletion or toggling visibility?

## Not here
- The definition of a `TreeNode` structure: defined in `../scene-node`.
- The implementation details of the `Icon` component: see [app/components/icon/icon.md](/app/components/icon/icon.md).
- The definition of drag types like `OMEGA_ASSET_DRAG_TYPE`: see [editor/scene/texture-refs.md](/editor/scene/texture-refs.md).
- The core logic for handling asset drops: see [editor/components/asset-explorer/asset-drag.md](/editor/components/asset-explorer/asset-drag.md).

## How it works
### Initialization and Input Binding
1. The component receives a `TreeNode<string>` via the `@Input() node`.
2. It injects `TREE_NODE_HOST` to access host state and methods.
3. The `renameInput` setter is triggered when the rename input element appears, setting focus and selecting text after a short delay.

### Node Interaction Flow
1. `onClick`: If not currently renaming, calls `this.host.nodeClicked(this.node, event)` after stopping propagation.
2. `onDoubleClick`: If not currently renaming, calls `this.host.nodeDoubleClicked(this.node)` after stopping propagation.
3. `onContextMenu`: Calls `this.host.nodeContextMenu(this.node, event)` after stopping propagation.
4. `onDeleteClick`: Calls `this.host.nodeDeleted(this.node)` after stopping propagation.
5. `onToggleHidden`/`onToggleLocked`: Calls respective host methods after stopping propagation.

### Renaming Flow
1. `onRenameKey`: If 'Enter' is pressed, calls `this.host.renameDone(this.node, value)`; if 'Escape' is pressed, calls `this.host.renameDone(this.node, null)`.
2. `onRenameBlur`: If `this.renaming` is true, calls `this.host.renameDone(this.node, value)`.

### Drag and Drop Flow
1. `onDragStart`: If not renaming and `event.dataTransfer` exists, it sets JSON data containing `{ id, name }` and sets a specific data type (`OMEGA_ENTITY_DRAG_TYPE`) for entity IDs.
2. `onDragOver`: Prevents default behavior, calculates the vertical position (`y`) relative to the node's bounding box, and sets `this.dropPosition` to 'above', 'below', or 'inside' based on thirds division.
3. `onDragLeave`: Resets `this.dropPosition` to `null`.
4. `onDrop`: Prevents default behavior and stops propagation. It first checks for `OMEGA_ASSET_DRAG_TYPE` data; if found, it attempts to parse it and calls `this.host.assetDropped`. Otherwise, it checks for the generic 'application/json' data, parses it, and if it's a valid, different node ID, calls `this.host.nodeDropped`.

## Changing it
### Modifying Drop Position Logic
1. Adjust the threshold calculations within `onDragOver` to change how 'above', 'below', or 'inside' are determined.
2. Ensure the logic in `onDrop` correctly handles the fallback to `'inside'` if `this.dropPosition` is null.

### Changing Node Interaction Handlers
1. Modify the logic inside `onClick` or `onDoubleClick` to conditionally call different host methods based on the node's state, rather than just calling `nodeClicked` or `nodeDoubleClicked`.

## Contracts & pitfalls
- The `dropPosition` logic relies on the node's actual rendered height being accurate via `getBoundingClientRect()` in `onDragOver`.
- `onDrop` assumes that if `OMEGA_ASSET_DRAG_TYPE` is present, the data is an asset ID that can be parsed as JSON `{ id: ... }`.
- The `renameInput` setter uses `setTimeout` to ensure focus happens after the element is rendered in the DOM.
- The `onDrop` handler uses `try...catch` blocks to silently ignore data that does not conform to expected JSON structures for either assets or nodes.

## Configuration
No configuration.
