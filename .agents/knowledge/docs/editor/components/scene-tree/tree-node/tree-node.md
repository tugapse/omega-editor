## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TreeNodeComponent | [editor/components/scene-tree/tree-node/tree-node.ts](/editor/components/scene-tree/tree-node/tree-node.ts) |

This component is responsible for rendering a single, interactive node within the scene hierarchy tree view. Its primary function is to represent a `SceneEntity` or similar hierarchical element, allowing users to interact with it through selection, deletion, focusing, and drag-and-drop operations. It manages the visual state, such as whether a node is collapsed or expanded, based on its hierarchy and predefined size limits.

Architecturally, `TreeNodeComponent` acts as a view component within the editor's scene tree structure. It receives its data via the `@Input()` `node` property and emits various events (`nodeDropped`, `assetDropped`, `nodeSelected`, etc.) that are consumed by parent components, such as the main scene editor view or the asset explorer, allowing for complex scene manipulation workflows.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `AssetDrop<T>` | Interface | Defines the structure for an asset dropped onto a tree node, including the asset ID, the target node, and the drop position. |
| `TreeNodeComponent<T>` | Class | The main component class managing the rendering and interaction logic for a single tree node. |
| `nodeDropped` | Output Event | Emits when one node is dropped onto another node in the tree. |
| `assetDropped` | Output Event | Emits when an asset (prefab/model) is dropped onto the node from the asset explorer. |
| `visibilityChange` | Output Event | Emits when the visibility state of the node changes. |
| `nodeSelected` | Output Event | Emits when the node is clicked and selected. |
| `nodeFocused` | Output Event | Emits when the node is double-clicked, typically to focus the viewport on it. |
| `nodeDeleted` | Output Event | Emits when the node is deleted, either by user action or child deletion. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component calculates its `collapsed` state by checking a static map (`collapsedById`) or by recursively counting its descendants using the `descendants` static method. Drag-and-drop logic determines the drop position (`above`, `below`, `inside`) based on the mouse's vertical position relative to the node's bounding box.
- **Side Effects:** The component emits events that trigger state changes in parent components, which may involve filesystem or network interactions (e.g., saving scene changes). It uses `console.debug` for logging.
- **Error Handling:** The `onDrop` method includes a `try...catch` block to handle parsing errors when attempting to process dropped data, specifically catching cases where the dropped data is not a valid asset JSON structure.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [app/components/icon/icon.ts](/app/components/icon/icon.ts)
- **Internal:** [editor/components/asset-explorer/asset-drag.ts](/editor/components/asset-explorer/asset-drag.ts)
- **Internal:** [editor/scene/texture-refs.ts](/editor/scene/texture-refs.ts)
