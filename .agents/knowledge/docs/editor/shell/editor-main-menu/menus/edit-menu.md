# EditMenu (`src/editor/shell/editor-main-menu/menus/edit-menu.ts`)

This class is responsible for generating the list of actions available in the main Edit menu, based on the current state of the scene and selected entities.

## Look here to
- determine which actions are available in the main Edit menu
- check the conditions for enabling/disabling 'undo', 'redo', or 'paste'
- find out how the 'rename' action is triggered based on selection count
- see how the 'settings' and 'shortcuts' menu items open their respective windows
- understand the dependencies required to build the menu items

## Not here
- The definition of `MenuNode` structure: ([editor/shell/context-menu/context-menu.model.md](/editor/shell/context-menu/context-menu.model.md))
- The logic for undo/redo operations: ([editor/scene/history/scene-history.service.md](/editor/scene/history/scene-history.service.md))
- The specific implementation of entity selection or primary entity retrieval: ([editor/scene/tree/scene-tree-menu.service.md](/editor/scene/tree/scene-tree-menu.service.md))
- How the `ShortcutsWindow` component is defined: ([editor/shell/window/shortcuts-window/shortcuts-window.md](/editor/shell/window/shortcuts-window/shortcuts-window.md))

## How it works
### Generating the Edit Menu Items
1. `menus.items()` is called, which retrieves the currently selected entities via `this.actions.selectedEntities()` and the primary entity via `this.actions.primaryEntity()`.
2. It checks if any entities are selected (`none = !selected.length`).
3. It constructs an array of `MenuNode` objects, where each node's `disabled` status is determined by checks against `this.history.canUndo()`, `this.history.canRedo()`, `this.actions.canPaste()`, or selection constraints (e.g., `selected.length !== 1` for 'rename').
4. The `run` property of each node executes the corresponding action method on `this.actions` or opens a window via `this.settings.open()` or `this.windows.openOnce()`.

## Changing it
### Modifying the 'rename' action trigger
1. Update the condition `selected.length !== 1 || !this.actions.tree` within the 'rename' menu item definition.
2. Ensure that `this.actions.requests.next({ kind: 'rename', entity: selected[0] })` correctly handles the entity passed.

### Changing the 'shortcuts' window opening behavior
1. Modify the call to `this.windows.openOnce` within the 'shortcuts' menu item definition.
2. Adjust parameters like `title` or `footer` if the window presentation needs to change.

## Contracts & pitfalls
- The `disabled` status of menu items relies entirely on the current state returned by `SceneTreeMenuService` and `SceneHistoryService`.
- The 'rename' action requires exactly one selected entity (`selected.length === 1`) and that `this.actions.tree` is truthy.
- The 'paste' action requires a primary entity (`primary`) to be available for the `this.actions.paste(primary)` call.

## Configuration
No configuration.
