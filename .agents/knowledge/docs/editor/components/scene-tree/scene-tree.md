# SceneTree (`src/editor/components/scene-tree/scene-tree.ts`)

This component renders the hierarchical scene tree structure, manages entity selection, handles drag-and-drop operations, and provides keyboard/context menu interaction for scene manipulation.

## Look here to
- How to modify the logic for placing assets dropped onto the scene tree body.
- Where to adjust the entity naming convention when creating new objects.
- How to implement custom behavior for entity selection changes across the editor.
- Where to hook into the scene update lifecycle to refresh the tree view.
- How to change the default entities available in the "+" add menu.

## Not here
- The definition of `SceneEntity` or `Scene` objects: defined in `omega-game-engine`.
- The specific logic for rendering individual nodes: handled by `TreeNodeComponent` ([./scene-tree/tree-node/tree-node.md](/src/editor/components/scene-tree/scene-node.md)).
- The implementation details of entity operations like copy/paste: handled by `EntityOpsService` ([@editor/services/entity-ops.service.md](/src/editor/services/entity-ops.service.md)).
- The logic for filtering the tree based on search input: handled by `filterTree` and `listedNodes` ([./scene-tree/tree-view.md](/src/editor/components/scene-tree/tree-view.md)).

## How it works
### Initialization and Scene Listening
1. The component subscribes to `editorService.onSceneUpdated` and `editorService.onSceneLoaded` to update its `targetScene` via the `targetScene` setter.
2. Upon scene load, it emits the selected entity via `sceneTreeService.onEntitySelected`.
3. It subscribes to `sceneTreeService.onEntitySelected` to manage the `TreeSelection`, updating the primary selection and revealing the entity in the viewport if a UUID is present.
4. It subscribes to `menus.requests` to handle context menu and add menu requests.

### Rendering and Data Preparation
1. When `targetScene` is set, `prepareObjects()` is called.
2. `prepareObjects()` filters scene objects to exclude transient ones, builds `treeNodeMap` (UUID to `SceneEntity`), and determines root objects.
3. It recursively builds the tree structure using `createNodeListFromObjectArray` based on parent/child relationships derived from `ob.transform.parent`.
4. `objectsToDraw` and `sceneTreeNodes` are populated, and the selection is constrained to existing nodes.

### User Interaction Flow (Selection/Navigation)
1. `nodeClicked()` handles selection changes: `Ctrl/Meta` toggles, `Shift` selects a range using `idsBetween`, otherwise it sets the selection to only the clicked node.
2. `nodeDoubleClicked()` sets selection and calls `editorService.focusEntity()` to frame the entity.
3. Keyboard navigation (`onKeyDown` / `onPlainKey`) allows moving selection (`step`), opening/closing nodes (`openOrClose`), renaming (`startRename`), and performing operations (Copy/Paste/Undo/Redo) via `menus`.
4. Search input (`setQuery`) triggers `refreshShown()`, which uses `filterTree` to generate `shownNodes`.

### Asset Dropping Flow
1. `onBodyDragOver` prevents default behavior if the dragged type matches `OMEGA_ASSET_DRAG_TYPE`.
2. `onBodyDrop` calls `placeAsset` with `undefined` parent, placing the asset at the top level.
3. `assetDropped` determines the parent transform (inside or next to) and calls `placeAsset` using the target node's entity.

## Changing it
### Modifying Asset Placement Logic
1. Modify `onBodyDrop` or `assetDropped` to change the default placement logic (e.g., always place relative to the camera).
2. If changing placement rules, ensure `placeAsset` correctly handles the `parent` argument passed to `placement.place`.
3. If the placement logic requires new validation, update `isPlaceable` in `@editor/components/asset-explorer/asset-placement.service.md`.

### Customizing Built-in Entity Creation
1. Modify the `builtInEntities` array in `SceneTree`.
2. Add a new entry defining the `metadata` (name, type, path) and the `create` function (which must return a `SceneEntity` or a Promise resolving to one).
3. If the new entity requires external setup (like terrain), ensure the creation function calls necessary services (e.g., `createFlatTerrain` or `createTerrainFromHeightmap`).

### Implementing Custom Context Menu Actions
1. Define the desired action within the `SceneTreeMenuService` ([./scene-tree-menu.service.md](/src/editor/components/scene-tree/scene-tree-menu.service.md)).
2. Ensure the entity or selection context is correctly passed to `menus.build` within `nodeContextMenu`.
3. If the action modifies the scene, ensure the necessary service calls are made within the menu handler, which will subsequently trigger scene updates reflected in this tree.

## Contracts & pitfalls
- The component relies on `SceneTreeService` to correctly emit entity selection changes to synchronize the inspector and viewport.
- `prepareObjects()` assumes that entities with a parent transform whose parent's parent entity is null are root objects.
- Entity UUIDs must be stable for selection and mapping (`treeNodeMap`) to function correctly across updates.
- Keyboard shortcuts rely on the host element being focusable (`host: { tabindex: '0' }`).
- The `nodeContextMenu` relies on `menus.build` to correctly aggregate all selected entities for menu generation.
- Terrain creation flows (`createFlatTerrain`, `createTerrainFromHeightmap`) rely on `TerrainDialogService` and `pickHeightmapFile` returning valid data or null.

## Configuration
No configuration.
