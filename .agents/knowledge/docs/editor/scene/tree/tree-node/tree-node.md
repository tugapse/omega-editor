# TreeNodeComponent (`src/editor/scene/tree/tree-node/tree-node.ts`)

This component renders a single, interactive node within the scene tree, managing user interactions like selection, renaming, collapsing, and asset/node dropping.

## Look here to
- How to implement custom logic when a node is clicked or double-clicked.
- Where to modify the behavior when a node is renamed (Enter/Escape/Blur).
- How to change the logic for determining if a node is collapsed based on host state.
- Where to hook into asset dropping or node dropping events on a specific node.
- How to control the drag operation when a node is dragged from the tree.

## Not here
- The definition of the underlying data model for a node: `TreeNode<string>` (from `../scene-node`).
- The host logic that processes node clicks, drops, or state changes: `TREE_NODE_HOST` (injected from `./tree-node-host`).
- The specific definitions for drag types: `OMEGA_ASSET_DRAG_TYPE` and `OMEGA_ENTITY_DRAG_TYPE` (from `@editor/assets/texture-refs` and `@editor/assets/explorer/asset-drag`).

## How it works
### Node Interaction Flow
1. User interacts (click, double-click, context menu) with the node.
2. `onClick`, `onDoubleClick`, or `onContextMenu` is called.
3. These methods check if the node is currently `renaming`.
4. If not renaming, the respective handler calls the corresponding method on the injected `host` instance (`this.host.nodeClicked`, etc.).

### Renaming Flow
1. User initiates renaming (implied by host state setting `renamingId`).
2. User types into the associated input field.
3. `onRenameKey` intercepts keyboard events: if 'Enter' is pressed, `this.host.renameDone(this.node, value)` is called; if 'Escape' is pressed, `this.host.renameDone(this.node, null)` is called.
4. If the input field loses focus, `onRenameBlur` is called, which executes `this.host.renameDone(this.node, value)` if the node is still in renaming mode.

### Drag and Drop Flow
1. User starts dragging the node via `onDragStart`. This sets the data transfer payload containing the node's ID and name, and sets the entity drag type.
2. When hovering over a potential drop target, `onDragOver` calculates `this.dropPosition` ('above', 'below', or 'inside') based on the mouse Y position relative to the node's height.
3. When the mouse leaves, `onDragLeave` resets `this.dropPosition` to `null`.
4. On `onDrop`, the component checks `event.dataTransfer` for asset data (`OMEGA_ASSET_DRAG_TYPE`). If found, `this.host.assetDropped` is called.
5. If no asset data, it checks for generic JSON data. If valid, it attempts to parse it as a dragged node and calls `this.host.nodeDropped`.

## Changing it
### Modifying Drop Position Calculation
1. Locate `onDragOver`.
2. Adjust the threshold calculations (`rect.height / 3` and `(rect.height / 3) * 2`) to change how 'above', 'below', or 'inside' is determined.
3. Ensure `event.preventDefault()` and `event.stopPropagation()` remain at the start of the function.

### Changing Node Interaction Handlers
1. Identify the specific interaction method (e.g., `onClick`, `onDeleteClick`).
2. Modify the call to `this.host.<methodName>(...)` to alter the behavior passed to the host.
3. Ensure `event.stopPropagation()` is called to prevent propagation outside the node component.

## Contracts & pitfalls
- The `node` input must conform to `TreeNode<string>` structure, including the presence of `children` and `id`.
- The `host` instance must implement methods like `nodeClicked`, `assetDropped`, and `renameDone` as expected by the component logic.
- The `renameInput` setter relies on `setTimeout` to ensure focus is set *after* the element is rendered in the DOM.
- Dragging is blocked if the node is currently `renaming`.
- `onDrop` relies on `this.dropPosition` being set correctly by `onDragOver` and cleared by `onDragLeave`.

## Configuration
No configuration.
