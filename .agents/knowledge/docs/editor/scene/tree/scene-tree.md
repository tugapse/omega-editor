# SceneTree (`src/editor/scene/tree/scene-tree.ts`)

This component is responsible for rendering and managing the hierarchical structure of the scene entities, handling user interactions like selection, navigation, context menus, and asset placement.

## Look here to
- How to force a complete recalculation and redraw of the scene tree based on the current scene state
- Where to modify the logic for dropping an asset onto empty space in the tree
- How to implement custom logic for entity selection (single, toggle, range)
- How to hook into scene updates to automatically refresh the tree display
- Where to define the mapping between `EntityType` and display icons
- How to handle keyboard shortcuts for undo/redo, copy/paste within the tree

## Not here
- The definition of `SceneEntity` or `Scene` objects: defined in `omega-game-engine`.
- The logic for creating new entities: handled by `EntityCreatorService` ([editor/scene/entities/entity-creator.service.md]).
- The logic for placing assets: handled by `AssetPlacementService` ([editor/assets/explorer/asset-placement.service.md]).
- The structure of the context menu items: defined in `MenuNode` ([editor/shell/context-menu/context-menu.model.md]).

## How it works
### Scene Initialization and Subscription Flow
1. The component is initialized, injecting services like `SceneTreeService`, `EditorService`, and `SceneTreeMenuService`.
2. Subscriptions are set up: `editorService.onSceneUpdated` and `editorService.onSceneLoaded` trigger the `targetScene` setter, which calls `prepareObjects()`.
3. `sceneTreeService.onEntitySelected` updates the local `selection` state, potentially updating the primary selection and calling `reveal(entity)` to focus the entity in the viewport.
4. `menus.requests` subscribes to incoming requests, routing them to `onRequest()`.

### Scene Tree Preparation Flow (`prepareObjects`)
1. The component filters `this.scene.objects` to exclude transient entities, populating `treeNodeMap`.
2. It identifies `rootObjects` (entities without a grandparent).
3. It iterates through all scene objects to build `childObjects` map, grouping entities by their parent's UUID, only considering parents that have a grandparent.
4. `createNodeListFromObjectArray` is called recursively on `rootObjects` and `childObjects` to build `sceneTreeNodes`.
5. `objectsToDraw` and `sceneTreeNodes` are set, and `selection` is filtered to only include existing entities.

### Asset Drop Flow (`onBodyDrop`)
1. `onBodyDrop` extracts the asset ID from the drag event using `AssetDrag.asset(event)`.
2. If an asset exists, `placeAsset(asset.id, undefined)` is called to place it at the scene root.

### Asset Placement Flow (`placeAsset`)
1. `explorer.findFile(assetId)` retrieves the asset file.
2. It checks if the file is placeable using `AssetPlacementService.isPlaceable(file)`.
3. If valid, `placement.place(file, parent)` executes the placement logic.
4. If successful and the file is not a prefab, `explorer.refresh()` is called.

### Entity Creation Flow (`onEntitySelected` from Add Menu)
1. `onEntitySelected` finds the `EntityKind` corresponding to the selected `ClassMetadata`.
2. It calls `creator.add(kind, parent)` to instantiate the entity.
3. The component then focuses the host element to return focus to the tree for keyboard shortcuts.

## Changing it
### Changing how scene updates refresh the tree
1. Modify the subscription logic in the `constructor` to listen to a different editor event if `editorService.onSceneUpdated` is insufficient.
2. Ensure `targetScene` setter correctly calls `prepareObjects()` upon receiving a new `Scene` object.

### Modifying asset drop behavior (e.g., changing placement logic)
1. Update `onBodyDrop` if the asset extraction logic needs modification.
2. Modify `placeAsset` to change how `parent` is determined or how `explorer.notify` is called upon failure.
3. If placement success criteria change, update the check `!/\.prefab$/i.test(file.name)` in `placeAsset`.

### Altering selection interaction (e.g., changing shift-click behavior)
1. Modify `nodeClicked` to change the logic inside the `if/else if` block handling `event.ctrlKey`, `event.metaKey`, and `event.shiftKey`.
2. Adjust `step` if the range calculation logic needs to change when `extend` is true.

## Contracts & pitfalls
- The `targetScene` setter relies on `prepareObjects()` being sufficient to rebuild the tree; if scene changes occur outside of `EditorService` events, the tree will be stale.
- `prepareObjects` explicitly filters out transient entities (`!o.transient`), so runtime-generated entities like terrain chunks will not appear in the tree.
- The `selectedEntities()` sorting relies on the order provided by `listed()`, which respects collapse states; changes to `sceneTreeCollapse` logic will affect sorting.
- `reveal(entity)` uses `setTimeout` to ensure DOM rendering occurs before scrolling, which is a necessary timing contract.

## Configuration
No configuration.
