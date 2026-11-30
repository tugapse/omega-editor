## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **SceneTree** | [editor/components/scene-tree/scene-tree.ts](/editor/components/scene-tree/scene-tree.ts) |

This component is responsible for rendering and managing the hierarchical structure of entities within the active scene, known as the Scene Tree. Its primary function is to translate the raw entity data from the `Scene` object into a navigable, interactive tree structure composed of `TreeNode` instances. It handles user interactions such as selection, deletion, and reordering of entities within the scene hierarchy.

Architecturally, `SceneTree` acts as a primary UI controller for scene management. It subscribes to updates from the `EditorService` and `SceneTreeService` to keep its internal state synchronized with the global scene state. It utilizes various factories and services, such as [SceneTreeService](/editor/components/scene-tree/scene-tree.service.md), [EditorService](/editor/services/editor.service.md), and [TerrainDialogService](/editor/services/terrain-dialog.service.md), to facilitate entity creation and manipulation.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `SceneTree` | Class | Manages the display and interaction logic for the scene hierarchy. |
| `toggleObj(obj: SceneEntity, event: Event)` | Method | Toggles the visibility (`obj.show`) of a given `SceneEntity`. |
| `entitySelected(entity: SceneEntity, event: MouseEvent)` | Method | Handles entity selection via mouse events, updating the selected UUID and notifying services. |
| `refreshTree()` | Method | Forces a complete recalculation and redraw of the scene tree based on the current scene state. |
| `handleNodeDropped(event: { draggedNode: TreeNode<string>; targetNode: TreeNode<string>; dropPosition: 'above' | 'below' | 'inside' })` | Method | Processes a drop event, modifying the parent/sibling relationships of entities in the scene. |
| `onNodeDeleted(node: TreeNode<string>)` | Method | Deletes an entity and all its descendants from the scene and updates the UI state. |
| `onNodeSelected(node: TreeNode<string>)` | Method | Handles selection of a tree node, updating the internal selected UUID and notifying services. |
| `onSceneTreeAddNewRequested(event: MouseEvent)` | Method | Opens the entity creation menu at the cursor position, populating available entity metadata. |
| `inspectScene(arg0: Scene)` | Method | Emits the entire scene object through the `SceneTreeService` for inspection purposes. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component builds the tree structure by first identifying root objects (those without a grandparent entity). It then recursively traverses the scene objects, using `childObjectsMap` to group entities by their parent's UUID, creating a nested `TreeNode` structure. Entity manipulation methods like `handleNodeDropped` and `deleteEntityAndChildren` directly modify the `transform.parent` properties of `SceneEntity` objects within the `Scene`.
- **Side Effects:** Interacts heavily with external state: it subscribes to `EditorService.onSceneUpdated` and `EditorService.onSceneLoaded` to react to global scene changes. It mutates the `Scene` object's internal object list (`this.scene.objects`) during drag-and-drop operations. It also calls `editorService.requestCanvasResize()` upon entity selection.
- **Error Handling:** Catches errors during heightmap loading within `createTerrainFromHeightmap`, logging them to the console and returning `null` to prevent application failure.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `omega-game-engine`
- **Internal:** [Icon](/app/components/icon/icon.md), [SceneTreeService](/editor/components/scene-tree/scene-tree.service.md), [EditorService](/editor/services/editor.service.md), [TreeNode](/editor/components/scene-tree/scene-node.md), [TreeNodeComponent](/editor/components/scene-tree/tree-node/tree-node.md), [AddBehaviourMenuComponent](/editor/components/add-behaviour-menu/add-behaviour-menu.md), [SceneEntity](/omega-game-engine/scene-entity.md), [EntityType](/omega-game-engine/entity-type.md), [Scene](/omega-game-engine/scene.md), [ObjectInstanciator](/omega-game-engine/object-instanciator.md), [ClassMetadata](/omega-game-engine/class-metadata.md), [ClassType](/omega-game-engine/class-type.md), [TerrainBehaviour](/omega-game-engine/terrain-behaviour.md), [PrimitiveFactory](/editor/scene/primitive-factory.md), [TerrainFactory](/editor/scene/terrain-factory.md), [TerrainSnap](/editor/scene/terrain-snap.md), [TerrainDialogService](/editor/services/terrain-dialog.service.md)