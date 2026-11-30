## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **TreeNodeComponent** | [src/editor/components/scene-tree/tree-node/tree-node.ts](/src/editor/components/scene-tree/tree-node/tree-node.ts) |

This component is responsible for rendering a single, interactive node within the scene tree view. It manages the display state, handles user interactions such as selection, deletion, and collapsing/expanding branches, and facilitates drag-and-drop operations for reordering or nesting entities.

It functions as a primary UI component within the editor's scene hierarchy visualization. It relies on the data structure provided by `SceneEntity` and communicates state changes (like node selection or dropping) up to parent components via its `@Output()` events, integrating it into the overall scene management flow.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `TreeNodeComponent<T>` | Class | Represents a single node in the scene tree. It accepts a `node` and `selectedNodeId` as inputs and emits events for user actions. |
| `nodeDropped` | EventEmitter | Emitted when a node is successfully dropped onto this node, carrying the dragged node, target node, and drop position. |
| `visibilityChange` | EventEmitter | Emitted when the visibility state of the node changes. |
| `nodeSelected` | EventEmitter | Emitted when the node is clicked and selected. |
| `nodeDeleted` | EventEmitter | Emitted when the node is deleted, carrying the deleted node object. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages its collapsed state using a static `Map` (`collapsedById`) to persist state across rebuilds. It calculates the `collapsed` status by checking the map or by recursively counting descendants if no state is found. Drag-and-drop logic uses `onDragOver` to determine if the drop target is 'above', 'below', or 'inside' based on the mouse Y-coordinate relative to the node's bounding box.
- **Side Effects:** Emits events (`nodeDropped`, `visibilityChange`, `nodeSelected`, `nodeDeleted`) which propagate state changes out of the component. It uses `console.debug` for logging.
- **Error Handling:** The `onDrop` method includes a check to ensure the `draggedNode` exists and is not the same as the current node's ID before emitting the drop event.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [omega-game-engine](/omega-game-engine.md)
- **Internal:** [src/app/components/icon/icon](/src/app/components/icon/icon.md)
- **Internal:** [../scene-node](/../scene-node.md)