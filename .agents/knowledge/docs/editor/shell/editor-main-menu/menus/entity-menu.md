# EntityMenu (`src/editor/shell/editor-main-menu/menus/entity-menu.ts`)

This file constructs the menu structure for entity creation and entity actions available within the editor's main menu context.

## Look here to
- How to add a new entity type (primitive, light, camera, etc.) to the available menu options.
- Where to find the logic for actions related to the currently selected entity in the scene.
- How to change the default icons or labels for built-in entity types.
- What conditions disable the 'focus' action in the entity menu.

## Not here
- The definition of an `EntityKind` or its metadata: see [editor/scene/entities/entity-creator.service.md](/editor/scene/entities/entity-creator.service.md).
- The implementation of adding an entity to the scene: see [editor/scene/entities/entity-creator.service.md](/editor/scene/entities/entity-creator.service.md).
- The structure of the menu nodes themselves: see [editor/shell/context-menu/context-menu.model.md](/editor/shell/context-menu/context-menu.model.md).

## How it works
### Building the Entity Menu Structure
1. The `items()` method is called to generate the menu array.
2. It first calls `this.creator.kinds()` to retrieve all available entity kinds.
3. It uses helper functions (`add`, `group`) to structure the menu:
    - It adds sections for 'empty', 'primitive', 'light', 'camera', 'sound', 'terrain', and 'other' entities.
    - For each entity group, it maps the available `EntityKind`s to `MenuNode`s using `this.row()`.
    - It appends the results of `this.selection()` to include context-aware actions.

### Determining Entity Menu Items
1. The `row()` method processes a single `EntityKind`.
2. It checks if the kind belongs to the 'light' group and uses `LIGHTS` to determine a specific label and icon based on `kind.metadata.name`.
3. If it's not a light, it uses `kind.metadata.name` as the label, unless the group is 'camera', in which case it uses the translated string for 'menu.camera'.
4. It returns a `MenuNode` where the `run` function executes `this.creator.add(kind)`.

### Generating Selection Actions
1. The `selection()` method retrieves the `primaryEntity()` from `this.tree`.
2. It filters nodes from `this.tree.buildForSelection()` that match the regex `FROM_TREE` to find relevant scene tree entries.
3. It constructs the 'focus' action, which is disabled if no entity exists or if `this.editor.viewMode()` is 'game'.
4. It maps the filtered shared nodes into menu items, ensuring `separatorBefore` is false for these items.

## Changing it
### Adding a new entity type (e.g., 'ParticleSystem')
1. Define the new entity kind in the entity creator service (external to this file).
2. If the entity is a light, update the `LIGHTS` record in this file.
3. If it's a standard entity, update the `kinds` filtering logic or add a new group entry in `items()` to include the new type.

### Modifying the 'focus' action behavior
1. Change the condition in `selection()` to alter when the 'focus' action is disabled (e.g., checking a different view mode).
2. If the focus action needs to call a different method, update the `run` function within the 'focus' menu node definition.

## Contracts & pitfalls
- The `run` function in menu items relies on `this.creator.add(kind)` executing successfully; failure here will result in undefined behavior for the user.
- The `selection()` method relies on `this.tree.primaryEntity()` returning a non-null entity for the 'focus' action to be enabled.
- The `LIGHTS` map requires that `kind.metadata.name` exactly matches a key in `LIGHTS` for light entities to receive specialized labels/icons.
- The regex `FROM_TREE` dictates which scene tree nodes appear in the selection menu; changing this affects context menu visibility.

## Configuration
No configuration.
