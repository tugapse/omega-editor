# ContextMenuModel (`editor/context-menu/context-menu.model.ts`)

This file defines the data structures and logic for constructing hierarchical context menus from a list of registered options based on a given context.

## Look here to
- How to structure a menu item that can lead to a submenu versus one that executes a function.
- Where to register and unregister custom `ContextMenuOption`s for a specific context type `C`.
- How to generate the final `MenuNode[]` structure given a set of options and a context object.
- How to define the visual hierarchy of a menu using the `path` property of an option.

## Not here
- The definition of the context type `C` itself.
- The logic for rendering the final `MenuNode[]` into a UI element.

## How it works
### Building the Menu Structure
1. Options are filtered based on `option.visible?.(context) ?? true`.
2. The filtered options are sorted first by `option.order` (defaulting to 100), then by original registration order.
3. The code iterates through the sorted options, using `splitMenuPath(option.path)` to determine the menu hierarchy.
4. For all labels except the last one in the path, it traverses or creates intermediate `MenuNode`s (groups) within the `root` array structure.
5. The final label in the path is added as a terminal `MenuNode` to the appropriate group's children.
6. The `ContextMenuRegistry.build(context)` method orchestrates this by calling `buildMenu` with the registered options and group icons.

### Registering Options
1. A user calls `ContextMenuRegistry.register(option)` to add an option to the registry.
2. This automatically calls `unregister(option.id)` first, ensuring that only one option with a given `id` is active.
3. The method returns a cleanup function that calls `unregister(option.id)` to remove the option.

## Changing it
### Adding a new context menu option
1. Define a new `ContextMenuOption<C>` instance, ensuring `id`, `path`, and the execution logic (`run`) are correct for the target context `C`.
2. Obtain an instance of `ContextMenuRegistry<C>` for the relevant context.
3. Call `registry.register(newOption)` to add it to the menu system.

### Changing submenu grouping logic
1. Modify the traversal logic within `buildMenu` where `labels.slice(0, -1)` is processed to alter how intermediate nodes are created or found.
2. Ensure that any changes to group creation correctly handle the `groupIcons` map provided to `buildMenu`.

## Contracts & pitfalls
- The `path` string dictates the exact hierarchy; empty or malformed paths will be ignored by `splitMenuPath`.
- Menu options are sorted primarily by `order`, and secondarily by their original index in the `options` array if orders are equal.
- `ContextMenuRegistry.register` enforces uniqueness by ID; calling it twice with the same ID will overwrite the previous registration.
- The `run` function in `ContextMenuOption` must handle its context `C` correctly, as it is called by the resulting `MenuNode.run`.

## Configuration
No configuration.
