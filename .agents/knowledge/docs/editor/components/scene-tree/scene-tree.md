## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| SceneTree | /editor/components/scene-tree/scene-tree.ts |

This component is responsible for rendering and managing the hierarchical structure of entities within the game scene, commonly known as the Scene Tree. Its primary function is to visualize all active `SceneEntity` objects, allowing users to select, manipulate, and organize them within the editor interface. It handles the complex logic of traversing the scene graph, mapping entities to tree nodes, and responding to user interactions like dragging, dropping, and selection.

Architecturally, `SceneTree` acts as a primary view component within the editor framework. It consumes the current state of the scene via the `targetScene` input, subscribing to updates from [editor/services/editor.service.ts]. It interacts heavily with various services—such as [editor/components/asset-explorer/asset-placement.service.md] for asset placement and [editor/services/scene-tree.service.md] for broadcasting selection changes—to facilitate scene modification operations.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| SceneTree | Class | Manages the scene graph visualization and interaction logic. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component builds the scene tree structure by traversing the `scene.objects` array. It first maps all entities by UUID into `treeNodeMap`. It then recursively constructs `TreeNode` objects, determining parent-child relationships based on the `Transform` component's parent entity. It handles user interactions like `handleAssetDropped` (placing assets based on drop location) and `handleNodeDropped` (reordering or parenting entities).
- **Side Effects:** Interacts with the network/state management via subscriptions to `editorService.onSceneUpdated` and `editorService.onSceneLoaded`. It mutates the scene state by calling `placeAsset` and `handleNodeDropped`, which ultimately triggers updates via `editorService.onSceneUpdated.emit(this.scene)`. It also calls `this.editorService.requestCanvasResize()` upon entity selection.
- **Error Handling:** Catches errors during asset placement within `placeAsset` and notifies the user via `explorer.notify`. It handles null or undefined states for `scene` and entities gracefully throughout its methods.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `angular/core`
- **Internal:** [app/components/icon/icon.md], [editor/components/asset-explorer/asset-drag.md], [editor/components/asset-explorer/asset-placement.service.md], [editor/components/asset-explorer/assets-explorer.service.md], [editor/scene/primitive-factory.md], [editor/scene/terrain-factory.md], [editor/scene/terrain-snap.md], [editor/scene/texture-refs.md], [editor/services/editor.service.md], [editor/services/terrain-dialog.service.md]
