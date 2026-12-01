## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **SceneTree** | [editor/components/scene-tree/scene-tree.ts](/editor/components/scene-tree/scene-tree.ts) |

The `SceneTree` component is responsible for rendering and managing the hierarchical structure of entities within the active scene. It translates the raw `Scene` data model into a navigable tree view, allowing users to select, inspect, and manipulate entities within the editor interface. It handles complex interactions such as drag-and-drop asset placement and entity reordering within the scene hierarchy.

This component acts as a primary UI controller for scene management. It subscribes to state changes from [SceneTreeService](/editor/components/scene-tree/scene-tree.service.md) and [EditorService](/editor/services/editor.service.md) to keep its state synchronized with the global scene state. It utilizes various factory and service components, such as [AssetPlacementService](/editor/components/asset-explorer/asset-placement.service.md) and [TerrainDialogService](/editor/services/terrain-dialog.service.md), to facilitate creation and modification operations.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `SceneTree` | Class | Manages the display and interaction logic for the scene entity tree. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by subscribing to scene update events. It builds its internal representation (`sceneTreeNodes`) by traversing the scene's object hierarchy, mapping entities to `TreeNode` structures. It manages entity selection via `selectedUuid` and handles operations like moving nodes (`handleNodeDropped`) by manipulating the `Transform` parents and object array order within the `Scene`. Entity creation is handled via `builtInEntities` and `ObjectInstanciator`.
- **Side Effects:** Mutates the state of the `Scene` object by calling `dragged.transform.setParent()` or modifying `this.scene.objects` during node manipulation. It emits events via `SceneTreeService` upon selection changes. It calls methods on `EditorService` to request canvas resizing.
- **Error Handling:** Catches errors during asset placement (`placeAsset`) and notifies the user via `AssetsExplorerService` if placement fails. It handles null/undefined states for the target scene and entities gracefully.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [Icon](/app/components/icon/icon.md), [SceneTreeService](/editor/components/scene-tree/scene-tree.service.md), [EditorService](/editor/services/editor.service.md), [SceneEntity](/omega-game-engine/scene-entity.md), [EntityType](/omega-game-engine/entity-type.md), [Scene](/omega-game-engine/scene.md), [ObjectInstanciator](/omega-game-engine/object-instanciator.md), [ClassMetadata](/omega-game-engine/class-metadata.md), [ClassType](/omega-game-engine/class-type.md), [TerrainBehaviour](/omega-game-engine/terrain-behaviour.md), [Transform](/omega-game-engine/transform.md), [TreeNode](/editor/components/scene-tree/scene-node.md), [AssetDrop](/editor/components/scene-tree/tree-node/tree-node.md), [TreeNodeComponent](/editor/components/scene-tree/tree-node/tree-node.md), [AssetPlacementService](/editor/components/asset-explorer/asset-placement.service.md), [AssetsExplorerService](/editor/components/asset-explorer/assets-explorer.service.md), [OMEGA_ASSET_DRAG_TYPE](/editor/scene/texture-refs.md), [draggedAsset](/editor/components/asset-explorer/asset-drag.md), [AddBehaviourMenuComponent](/editor/components/add-behaviour-menu/add-behaviour-menu.md), [PRIMITIVES](/editor/scene/primitive-factory.md), [createPrimitiveEntity](/editor/scene/primitive-factory.md), [createTerrainEntity](/editor/scene/terrain-factory.md), [newTerrainGrid](/editor/scene/terrain-factory.md), [heightmapGrid](/editor/scene/terrain-factory.md), [heightmapSources](/editor/scene/terrain-factory.md), [loadHeightmapFile](/editor/scene/terrain-factory.md), [pickHeightmapFile](/editor/scene/terrain-factory.md), [placeNewTerrain](/editor/scene/terrain-snap.md), [TerrainDialogService](/editor/services/terrain-dialog.service.md)