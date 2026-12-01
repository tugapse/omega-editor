## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **TreeNodeComponent** | [editor/components/scene-tree/tree-node/tree-node.ts](/editor/components/scene-tree/tree-node/tree-node.ts) |

This component is responsible for rendering a single node within the scene tree structure. Its primary function is to manage the display, interaction, and state (such as collapsed status) of a `TreeNode<T>`, allowing users to view, select, focus, delete, and manipulate entities within the editor's hierarchy. It handles complex drag-and-drop interactions, distinguishing between dropping assets onto the node and dropping other nodes onto it.

Architecturally, `TreeNodeComponent` acts as a presentation layer component within the editor UI. It consumes the `TreeNode<T>` data model via `@Input()` and emits events (`@Output()`) when user interactions occur, such as `nodeDropped` or `assetDropped`. This allows parent components, like the main scene tree view, to handle the resulting state changes in the underlying scene graph or asset management system.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `AssetDrop<T>` | Interface | Defines the structure for an asset dropped onto a tree node, including the asset ID, the target node, and the drop position ('above', 'below', or 'inside'). |
| `TreeNodeComponent<T>` | Class | The main component managing the rendering and interaction logic for a single tree node. |
| `nodeDropped` | EventEmitter | Emits when one `TreeNode<T>` is dropped onto another. |
| `assetDropped` | EventEmitter | Emits when an asset (prefab/model) is dropped onto the node. |
| `visibilityChange` | EventEmitter | Emits when the node's visibility state changes. |
| `nodeSelected` | EventEmitter | Emits when the node is clicked and selected. |
| `nodeFocused` | EventEmitter | Emits when the node is double-clicked, focusing it in the viewport. |
| `nodeDeleted` | EventEmitter | Emits when the node is deleted, either via a context menu or child deletion. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages the collapsed state of nodes using a static `Map` (`collapsedById`) to persist state across rebuilds. It calculates the `collapsed` status based on this map or by recursively counting descendants if no state is found. Drag-and-drop logic uses `onDragOver` to determine if the drop occurs 'above', 'below', or 'inside' the node's bounding box. The `onDrop` handler differentiates between dropping an asset (identified by `OMEGA_ASSET_DRAG_TYPE`) and dropping another entity (identified by `'application/json'`).
- **Side Effects:** Mutates static state (`TreeNodeComponent.collapsedById`) to maintain UI state across component lifecycle events. It emits events that signal external state changes within the application (e.g., selection, deletion, dropping).
- **Error Handling:** The `onDrop` method includes a `try...catch` block specifically around parsing the asset JSON data, logging a catch if the data is not a valid asset structure.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [omega-game-engine](/omega-game-engine.md), [Icon](/src/app/components/icon/icon.md), [TreeNode](/../scene-node.md), [@editor/scene/texture-refs](/@editor/scene/texture-refs.md), [@editor/components/asset-explorer/asset-drag](/@editor/components/asset-explorer/asset-drag.md)