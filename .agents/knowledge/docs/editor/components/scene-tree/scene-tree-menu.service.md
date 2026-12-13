# SceneTreeMenuService (`src/editor/components/scene-tree/scene-tree-menu.service.ts`)

This service manages the context menu and keyboard shortcuts displayed within the Scene Tree component, coordinating entity operations like copy, paste, renaming, and prefab interaction.

## Look here to
- Implement a new context menu action for a specific entity type.
- Change the behavior of the 'paste' operation when no parent is specified.
- Modify the logic for when the 'prefab-open' menu item is visible.
- Add a custom shortcut key binding to an existing menu action.
- Adjust the flow for duplicating entities via the context menu.

## Not here
- The definition of the `SceneEntity` or `Scene` objects themselves (see `omega-game-engine`).
- The implementation details of entity operations like `remove` or `insert` (see [EntityOpsService](/editor/services/entity-ops.service.md)).
- The structure of the menu nodes being built (see [ContextMenuRegistry](/editor/context-menu/context-menu.model.md)).

## How it works
### Building the Menu Structure
1. `constructor()` calls `this.registerBuiltIns()` to populate the `registry` with predefined menu items.
2. `build(context: SceneTreeMenuContext)` is called by the UI to retrieve the final `MenuNode[]` by calling `this.registry.build(context)`.

### Executing Entity Operations (e.g., Copy/Cut)
1. A menu item triggers an action (e.g., `copy(entities)`).
2. The service checks if entities exist; if not, it shows a toast via `this.toast.show()`.
3. It calls `this.clipboard.set()` using `this.ops.take(entities)` to stage the entities in the clipboard.
4. A success toast is shown via `this.toast.show()`.

### Pasting Entities
1. `paste(parent)` first checks `this.clipboard.hasEntity()`.
2. If entities are present, it retrieves snapshots and `keepIds` from `this.clipboard.take()`.
3. It calls `this.ops.insert(snapshots, parent ?? null, keepIds, ...)` to perform the insertion.
4. A toast is shown indicating success or failure based on the result.

### Prefab Interaction
1. `openPrefab(root)` extracts the asset ID from `root.prefabUri` using `assetIdFromUri`.
2. It uses `this.explorer.findFile(id)` to locate the asset file.
3. If found, `this.explorer.openScene(file)` is called to load the prefab.

## Changing it
### Changing the 'Rename' Shortcut
1. Modify the `order` or `shortcut` property within the `r.register` call for the 'rename' ID in `registerBuiltIns()`.
2. If changing the visibility logic, update the `visible` function provided to the registration.

### Modifying Paste Behavior
1. Change the logic inside `paste(parent)` to alter how `parent` is determined or how `this.ops.insert` is called.
2. If the fallback behavior needs changing, adjust the `try...catch` block to alter the error toast shown via `this.toast.show(tr('error.paste_failed'))`.

### Customizing Prefab Unlinking
1. To change what happens when unlinking, modify the `run` function for the 'prefab-unlink' registration.
2. The action must call `this.prefabAction` wrapping `this.links.unlink(instance(c)!)` to ensure toast handling.

## Contracts & pitfalls
- The `visible` functions for menu items rely on the structure of `SceneTreeMenuContext` (specifically checking `entities.length` or accessing `entity.transform.parent`).
- The `prefab-open` visibility relies on `prefabInstanceRoot(entity)` returning a truthy value, which depends on the entity having a valid `prefabUri`.
- Operations like `copy` and `cut` rely on `this.ops.take(entities)` returning successfully to populate the clipboard.
- The `create-child` menu item requires the element to have a visible DOM element to calculate coordinates via `document.getElementById(entity.uuid)`.

## Configuration
No configuration.
