# EntityMenu (`src/editor/shell/editor-main-menu/menus/entity-menu.ts`)

This file constructs the menu structure for adding and interacting with entities within the editor's main menu, based on project settings and available entity types.

## Look here to
- Determine which entity types are available to add based on project settings (e.g., 2D vs 3D).
- Find the logic for adding specific entity categories like 'light', 'primitive', or 'ui'.
- Implement the selection menu items that operate on the currently selected entity in the scene.
- Modify how entity kinds are mapped to menu labels and icons.

## Not here
- The definition of an `EntityKind` or its metadata: defined in `editor/scene/entities/entity-creator.service.ts`.
- The specific implementation of adding an entity: handled by `EntityCreatorService` ([editor/scene/entities/entity-creator.service.md]).
- The current view mode of the editor: checked via `EditorService` ([editor/core/editor.service.md]).
- The structure of the menu nodes themselves: defined in `editor/shell/context-menu/context-menu.model.ts`.

## How it works
### Building the main entity menu
1. `EntityMenu.items()` is called to generate the menu structure.
2. It retrieves all available entity kinds using `this.creator.kinds()`.
3. It constructs various groups (e.g., 'add-2d', 'add-primitive', 'add-light') by filtering kinds based on `EntityGroup` and mapping them using the private `row` helper.
4. It checks `this.projectSettings.is2D()` to conditionally include or exclude the 'add-2d' group.
5. It assembles the final array by concatenating the 'add' groups, followed by the results of `this.selection()`.
6. `this.selection()` retrieves the primary entity from `SceneTreeMenuService` ([editor/scene/tree/scene-tree-menu.service.md]) and builds a selection menu containing focus and shared entity actions, filtering based on `FROM_TREE` regex.

### Generating a single entity row
1. `EntityMenu.row()` is called for a specific `EntityKind`.
2. It checks if the kind belongs to the 'light' group and looks up a specific light configuration in the `LIGHTS` map using the kind's metadata name.
3. It determines the menu label: either the localized light key, the hardcoded 'menu.camera' if it's a camera, or the kind's metadata name.
4. It returns a `MenuNode` configured to execute `this.creator.add(kind)` when selected.

## Changing it
### Adding a new entity group (e.g., 'add-network')
1. Define the new `EntityGroup` constant and associated icons/labels.
2. Update `EntityMenu.items()` to include a new group structure, similar to `group('add-primitive', ...)` or `group('add-ui', ...)`.
3. If the new group relies on specific entity kinds, ensure `EntityCreatorService` ([editor/scene/entities/entity-creator.service.md]) exposes those kinds correctly.

### Changing the selection menu behavior
1. Modify `EntityMenu.selection()` to change how `FROM_TREE` is tested or how `this.tree.primaryEntity()` is retrieved.
2. If the focus action needs to be disabled under different conditions, update the `disabled` check in the focus menu item.

## Contracts & pitfalls
- The `LIGHTS` map must contain keys matching the `kind.metadata.name` when `kind.group === 'light'`, or the light menu item will use the default icon.
- The `FROM_TREE` regex dictates which menu items appear in the selection context; changes here affect which tree-related actions are available.
- The `run` function in the generated `MenuNode` relies on `EntityCreatorService.add(kind)` succeeding without external state corruption.
- The `disabled` state of the 'focus' menu item depends on both the existence of an entity (`this.tree.primaryEntity()`) and the editor's view mode (`this.editor.viewMode() === 'scene'`).

## Configuration
No configuration.
