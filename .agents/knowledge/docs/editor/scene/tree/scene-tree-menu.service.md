# SceneTreeMenuService (`src/editor/scene/tree/scene-tree-menu.service.ts`)

This service manages all context menu interactions and actions for the Scene Tree component, handling operations like copy, paste, duplication, and prefab management.

## Look here to
- How do I register a custom context menu action for the Scene Tree?
- Where is the logic to determine which entities are currently selected in the Scene Tree?
- How can I trigger a scene operation (like rename or create child) from a context menu item?
- What are the specific conditions for showing the 'prefab-open' or 'prefab-apply' menu items?
- Where is the logic for handling undo/redo actions initiated from the context menu?

## Not here
- The definition of a context menu node structure: see [editor/shell/context-menu/context-menu.model.md].
- The core logic for performing entity operations (move, remove, duplicate): see [editor/scene/entities/entity-ops.service.md].
- The state of the selection in the tree: see [editor/scene/tree/scene-tree.service.md].
- The definition of the context data passed to the menu: see the `SceneTreeMenuContext` interface.

## How it works
### Initializing and Registering Built-ins
1. The `SceneTreeMenuService` is instantiated, injecting necessary services.
2. The constructor subscribes to `SceneTreeService.onEntitySelected` to update `this.lastPicked`.
3. `registerBuiltIns()` is called to populate the `ContextMenuRegistry` with default actions (rename, copy, paste, etc.).

### Building the Context Menu
1. `build(context)` is called, which delegates to `this.registry.build(context)` to generate the `MenuNode[]`.
2. `buildForSelection()` is used to generate the menu when multiple entities are selected, using `selectedEntities()` to gather the entities.

### Retrieving Selection State
1. `selectedEntities()` checks if `this.tree` is set; if so, it uses `this.tree.selectedEntities()`; otherwise, it uses `this.primaryEntity()` if `this.tree` is null.
2. `primaryEntity()` checks `this.tree.primaryEntity()`; if null, it checks `this.lastPicked` against the scene objects via `this.editorService.scene?.objects.includes(entity)`.

### Executing Actions (e.g., Copy/Paste)
1. For actions like `copy(entities)` or `cut(entities)`, the service validates input (e.g., `!entities.length`).
2. It calls `this.clipboard.set()` using operations from `this.ops.take()`.
3. Success or failure is reported via `this.toast.show()`.
4. `paste(parent)` first checks `this.clipboard.hasEntity()`, then calls `this.clipboard.take()` to get snapshots, and finally uses `this.ops.insert()` to place entities in the scene.

## Changing it
### Adding a new custom context menu action
1. Define the required `SceneTreeMenuContext` data structure if necessary.
2. Call `this.registry.register({...})` within `registerBuiltIns()`, providing a unique `id`, `path`, and the logic in the `run` function.
3. Ensure the `visible` predicate correctly checks the context data (`SceneTreeMenuContext`) to control when the item appears.

### Modifying Paste Behavior
1. Locate the `paste(parent)` method.
2. Adjust the logic within the `try...catch` block, specifically around the call to `this.ops.insert(snapshots, parent ?? null, keepIds, tr('label.history_paste'))`, to change how entities are placed.
3. Update the corresponding toast messages using `tr()` calls if the success reporting needs modification.

## Contracts & pitfalls
- The `primaryEntity()` relies on `this.lastPicked` being a valid object within `this.editorService.scene?.objects` if `this.tree` is null.
- The `paste` operation relies on `this.clipboard.take()` returning valid `snapshots` and `keepIds` for `this.ops.insert` to succeed.
- Prefab actions (`prefabAction`) wrap asynchronous calls and rely on `this.explorer.findFile(id)` succeeding for the `openPrefab` logic to proceed without error.
- The `below(entity)` helper relies on the DOM element corresponding to `entity.uuid` existing and having a `getBoundingClientRect()`.

## Configuration
No configuration.
