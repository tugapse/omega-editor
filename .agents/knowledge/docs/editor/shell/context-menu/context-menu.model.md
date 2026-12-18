# ContextMenuRegistry (`editor/shell/context-menu/context-menu.model.ts`)

This file defines the data structures and the `ContextMenuRegistry` class responsible for collecting, managing, and building context menus based on registered options for a specific context type.

## Look here to
- How do I register a new action item for a specific context?
- Where is the logic to convert registered options into the final `MenuNode` structure?
- How can I associate a specific icon with a submenu path (e.g., "Camera")?
- What is the lifecycle for an option registered via `register`?

## Not here
- The actual rendering or display of the menu: handled by `ContextMenuBuilder` ([./context-menu-builder.md](/editor/shell/context-menu/context-menu-builder.md)).
- The definition of the context types (`C`): these are passed into the registry.

## How it works
### Building the menu structure
1. The `build(context: C)` method is called on a `ContextMenuRegistry<C>` instance, passing in the current `context`.
2. This method delegates the construction to `ContextMenuBuilder.build`, passing the registry's internal `options`, the `context`, and the `groupIcons` map.
3. `ContextMenuBuilder` processes the registered `ContextMenuOption<C>` instances against the provided `context` to generate the final `MenuNode[]`.

## Changing it
### Adding a new context menu option
1. Define a new `ContextMenuOption<C>` instance, ensuring `id`, `path`, and the `run` function are provided.
2. Obtain an instance of `ContextMenuRegistry<C>` for the target context.
3. Call `registry.register(newOption)` to add the option and receive the cleanup function.

### Modifying submenu icons
1. Obtain an instance of `ContextMenuRegistry<C>`.
2. Call `registry.setGroupIcon(path, icon)` to map a submenu path string to a Font Awesome icon class.

## Contracts & pitfalls
- The `id` of a `ContextMenuOption` must be unique within the registry, as `register` replaces any existing option with the same ID.
- The `run` function within `ContextMenuOption` must accept the context type `C` and return `void` or `Promise<void>`.
- The `build` method relies on `ContextMenuBuilder.build` to correctly interpret the `visible` and `enabled` predicates against the provided `context`.

## Configuration
No configuration.
