# EntityMenu (`src/editor/shell/editor-main-menu/menus/entity-menu.ts`)

This file constructs the primary menu structure for entities, determining which entity creation options are available based on project settings and which entity-related actions are available for the currently selected entity in the scene tree.

## Look here to
- determine the full list of entity creation options available in the main menu
- see how the menu dynamically changes based on whether the project is set to 2D mode
- find the logic for adding entity-specific actions (like focus) when an entity is selected
- understand how light types are mapped to menu labels
- check the conditions under which the 'focus' action is enabled in the menu

## Not here
- The definition of available entity types: managed by [editor/scene/entities/entity-creator.service.md].
- The logic for adding entities to the scene: handled by [editor/scene/entities/entity-creator.service.md].
- The structure of a menu item: defined in [editor/shell/context-menu/context-menu.model.md].
- The current view mode of the editor: checked via [editor/core/editor.service.md].

## How it works
### Building the main entity menu structure
1. The `items()` method is called to generate the menu nodes.
2. It retrieves all available entity kinds using `this.creator.kinds()`.
3. It constructs groups of menu items: 'empty', 'primitive', 'light', 'camera', 'sound', 'terrain', 'water', 'text', 'ui', and 'other', using helper functions to filter kinds by group.
4. It checks `this.projectSettings.is2D()` to conditionally include or exclude the '2d' group.
5. It calls `this.selection()` to append entity-specific actions to the end of the list.

### Generating entity creation rows
1. The `row()` method takes an `EntityKind` and an icon.
2. It checks if the kind belongs to the 'light' group and uses the `LIGHTS` map to find a specific light configuration.
3. It determines the menu label: using the specific light key if available, falling back to 'menu.camera' if the group is 'camera', or using the kind's metadata name otherwise.
4. It returns a `MenuNode` where the `run` function executes `this.creator.add(kind)`.

### Generating selection actions
1. The `selection()` method retrieves the `primaryEntity()` from `this.tree`.
2. It builds a list of shared menu nodes by filtering nodes from `this.tree.buildForSelection()` that match the regex `FROM_TREE`.
3. It creates the 'focus' action node, which is disabled if no entity exists or if `this.editor.viewMode()` is not 'scene'.
4. It returns the 'focus' node followed by the mapped shared nodes.

## Changing it
### Adding a new entity creation category
1. Update the `EntityGroup` definitions within `EntityCreatorService` (or related configuration).
2. Modify the `items()` method in this file to include a new group structure (e.g., `...group('new-group', ...)`).
3. Implement the necessary filtering logic in the `add` helper function if the new group requires specific filtering.

### Modifying the 'focus' action logic
1. Change the condition in `selection()` that checks `this.editor.viewMode() !== 'scene'`.
2. If the logic relies on entity state, ensure the necessary entity state checks are performed against `this.tree.primaryEntity()`.

## Contracts & pitfalls
- The `LIGHTS` map must contain keys matching the `kind.metadata.name` for light entities to display the correct menu label.
- The `FROM_TREE` regex dictates which nodes from the scene tree are eligible for selection actions; changing this affects menu visibility.
- The 'focus' action is strictly tied to the editor being in 'scene' view mode as reported by [editor/core/editor.service.md].
- The `run` function in `row()` relies on `EntityCreatorService.add(kind)` succeeding without error.

## Configuration
No configuration.
