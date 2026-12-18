# ContextMenuBuilder (`src/editor/shell/context-menu/context-menu-builder.ts`)

This class is responsible for constructing the final, structured array of `MenuNode` objects from a list of registered `ContextMenuOption` instances based on a given runtime context.

## Look here to
- how to structure the final menu array from options and context
- how to determine which options are visible for a specific context
- how to group menu items into submenus based on the `option.path`
- how to apply sorting logic (order, index) to the visible options
- how to handle the `option.separatorBefore` flag during menu construction

## Not here
- The definition of `ContextMenuOption` or `MenuNode` structures ([./context-menu.model.md](/editor/shell/context-menu/context-menu.model.md)).
- The specific logic for checking visibility or enabling of an option, which resides within the context-aware functions on `ContextMenuOption`.

## How it works
### Building the menu structure
1. Options are filtered to include only those where `option.visible?.(context)` evaluates to true (or defaults to true).
2. The visible options are sorted first by `option.order` (defaulting to `DEFAULT_ORDER`), then by their original index.
3. The code iterates through the sorted visible options.
4. For each option, it splits `option.path` into `labels`.
5. It traverses the `root` menu structure, creating intermediate group nodes if a path segment (`label`) does not already exist in the current level's children.
6. The final menu item node is added to the deepest level reached, containing the option's execution logic (`run: () => option.run(context)`), disabled state, and separator information.
7. The resulting `root` array of `MenuNode`s is returned.

## Changing it
### Modifying the path splitting logic
1. Modify the `ContextMenuBuilder.splitPath` static method in `src/editor/shell/context-menu/context-menu-builder.ts`.
2. Adjust the logic to handle different path delimiters if necessary.

### Changing menu grouping behavior
1. Modify the loop within `ContextMenuBuilder.build` in `src/editor/shell/context-menu/context-menu-builder.ts`.
2. Adjust the condition `if (!group)` to change how submenus are created or found.

## Contracts & pitfalls
- The `option.path` must be consistently formatted, as `ContextMenuBuilder.splitPath` relies on `/` as a separator.
- The structure relies on the `option.order` being present or defaulting correctly to `DEFAULT_ORDER` for stable sorting.
- The `run` function on the `ContextMenuOption` must accept the context type `C` correctly.
- The creation of group IDs (`id: \`group:${groupPath}\``) assumes unique path segments across all options.

## Configuration
No configuration.
