## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| SceneTree | [src/editor/components/scene-tree/scene-tree.ts](/src/editor/components/scene-tree/scene-tree.ts) |

The `SceneTree` component is responsible for rendering and managing the hierarchical view of entities within the active scene. It translates the complex object graph of the `Scene` into a navigable tree structure, allowing users to select, inspect, and manipulate the scene's contents via the UI.

This component acts as a primary UI controller for scene navigation. It subscribes to updates from the [SceneTreeService](/src/editor/services/scene-tree.service.ts) and the [EditorService](/src/editor/services/editor.service.ts) to maintain synchronization with the underlying scene data model. It also handles user interactions like entity selection, node deletion, and spawning new entities via the [ObjectInstanciator](/src/omega-game-engine/class-metadata.ts).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| SceneTree | Class | Manages the scene entity tree visualization and interaction. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component builds the tree structure by first filtering scene objects to exclude transient ones. It then maps objects to a `treeNodeMap` using UUIDs for fast lookups. The `prepareObjects` method traverses the scene's object hierarchy to construct the `sceneTreeNodes` array, recursively building child nodes based on parent-child relationships defined in `SceneEntity.transform.parent`. User interactions like `handleNodeDropped` directly mutate the `SceneEntity` transforms (setting new parents) and the `Scene.objects` array, followed by emitting a scene update event.
- **Side Effects:** Mutates the state of the `Scene` object (e.g., changing object parents, removing entities) when handling drag-and-drop or deletion. It also calls `this.editorService.requestCanvasResize()` upon entity selection.
- **Error Handling:** Catches errors during terrain heightmap loading and parsing within `createTerrainFromHeightmap`, logging them to the console and returning `null`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:**
    - [Icon](/src/app/components/icon/icon.ts)
    - [SceneTreeService](/src/editor/services/scene-tree.service.ts)
    - [SceneEntity](/src/omega-game-engine/scene-entity.ts)
    - [EntityType](/src/omega-game-engine/entity-type.ts)
    - [Scene](/src/omega-game-engine/scene.ts)
    - [ObjectInstanciator](/src/omega-game-engine/class-metadata.ts)
    - [ClassMetadata](/src/omega-game-engine/class-metadata.ts)
    - [ClassType](/src/omega-game-engine/class-type.ts)
    - [TerrainBehaviour](/src/omega-game-engine/terrain-behaviour.ts)
    - [EditorService](/src/editor/services/editor.service.ts)
    - [TreeNode](/src/editor/components/scene-tree/scene-node.ts)
    - [TreeNodeComponent](/src/editor/components/scene-tree/tree-node/tree-node.component.ts)
    - [AddBehaviourMenuComponent](/src/editor/components/add-behaviour-menu/add-behaviour-menu.component.ts)
    - [PRIMITIVES](/src/editor/scene/primitive-factory.ts)
    - [createPrimitiveEntity](/src/editor/scene/primitive-factory.ts)
    - [createTerrainEntity](/src/editor/scene/terrain-factory.ts)
    - [newTerrainGrid](/src/editor/scene/terrain-factory.ts)
    - [heightmapGrid](/src/editor/scene/terrain-factory.ts)
    - [heightmapSources](/src/editor/scene/terrain-factory.ts)
    - [loadHeightmapFile](/src/editor/scene/terrain-factory.ts)
    - [pickHeightmapFile](/src/editor/scene/terrain-factory.ts)
    - [placeNewTerrain](/src/editor/scene/terrain-snap.ts)
    - [TerrainDialogService](/src/editor/services/terrain-dialog.service.ts)