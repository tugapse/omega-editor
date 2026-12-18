# EditMenu (`editor/shell/editor-main-menu/menus/edit-menu.ts`)

This class is responsible for constructing the array of `MenuNode` objects displayed in the main edit menu, determining the enabled/disabled state of each action based on the current scene state.

## Look here to
- How to modify the list of actions available in the main edit menu?
- Where to check if the undo/redo functionality is currently available?
- How to trigger the 'rename' action for a selected entity?
- Where is the logic to open the Settings window from the edit menu?
- How to change the default shortcut keys for 'cut' or 'paste'?

## Not here
- The definition of what a `MenuNode` is: see [editor/shell/context-menu/context-menu.model.md](/editor/shell/context-menu/context-menu.model.md).
- The implementation details of undo/redo: see [editor/scene/history/scene-history.service.md](/editor/scene/history/scene-history.service.md).
- The logic for selecting entities: see [editor/scene/tree/scene-tree-menu.service.md](/editor/scene/tree/scene-tree-menu.service.md).
- The implementation of opening windows: see [editor/shell/window/window.service.md](/editor/shell/window/window.service.md).

## How it works
### Generating the Edit Menu Items
1. `EditMenu.items()` is called to generate the menu structure.
2. It retrieves the currently selected entities via `this.actions.selectedEntities()` and the primary entity via `this.actions.primaryEntity()`.
3. It determines if no entities are selected (`none`).
4. It constructs an array of `MenuNode` objects, where each node's `disabled` state is conditionally set based on checks against `this.history.canUndo()`, `this.history.canRedo()`, `this.actions.canPaste()`, and the count of selected entities.
5. Actions like 'rename' are conditionally enabled only if exactly one entity is selected and `this.actions.tree` is available.
6. The 'settings' action uses `this.windows.openOnce` to launch the [SettingsWindow](/settings-window/settings-window.md).

## Changing it
### Modifying the Undo/Redo Behavior
1. Update the condition checks within `EditMenu.items()` to use a different service or state check instead of `this.history.canUndo()` or `this.history.canRedo()`.
2. Ensure the corresponding action (`this.actions.undo()` or `this.actions.redo()`) in [editor/scene/tree/scene-tree-menu.service.md](/editor/scene/tree/scene-tree-menu.service.md) is updated if the state check changes.

### Changing the Rename Trigger
1. Modify the condition in the 'rename' node within `EditMenu.items()` to change the required selection criteria (e.g., change `selected.length !== 1` to something else).
2. If the renaming logic itself changes, update the payload structure sent to `this.actions.requests.next({ kind: 'rename', entity: selected[0] })` in [editor/scene/tree/scene-tree-menu.service.md](/editor/scene/tree/scene-tree-menu.service.md).

## Contracts & pitfalls
- The menu relies on `this.actions.selectedEntities()` returning an array whose length dictates the availability of 'cut' and 'duplicate'.
- The 'rename' action strictly requires exactly one selected entity (`selected.length === 1`) and the availability of `this.actions.tree`.
- The 'paste' action relies on `this.actions.canPaste()` being accurate for the `primaryEntity()`.
- The 'settings' action uses `this.windows.openOnce`, meaning subsequent clicks will not re-trigger the window opening unless the service logic is modified.

## Configuration
No configuration.
