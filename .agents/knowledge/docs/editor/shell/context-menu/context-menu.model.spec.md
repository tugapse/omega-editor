# Context Menu Model Specification (`editor/shell/context-menu/context-menu.model.spec.ts`)

This file contains unit tests verifying the functionality of the context menu model, including path splitting, menu building logic, visibility/enabling checks, and the operations of `ContextMenuRegistry`.

## Look here to
- verify how `ContextMenuBuilder.splitPath` handles path strings like ' A // B / '
- test the nesting structure and icon assignment when using `ContextMenuBuilder.build`
- confirm that `ContextMenuBuilder.build` correctly filters options based on `visible` and `enabled` predicates
- check if the `run` function executes with the correct context object during menu building
- understand the lifecycle of options using `ContextMenuRegistry` (register, replace, remove)

## Not here
- The definition of `ContextMenuOption` or `ContextMenuRegistry` itself (see `./context-menu.model`).
- The implementation details of `ContextMenuBuilder` (see `./context-menu-builder`).

## How it works
### Testing path splitting
1. Call `ContextMenuBuilder.splitPath` with a path string (e.g., ' A // B / ').
2. The function splits the string by "/" and discards empty segments, returning an array of non-empty path parts.

### Testing menu construction and nesting
1. Call `ContextMenuBuilder.build` providing an array of options, a context object (`{ kind: string }`), and an icon map (`Map<string, string>`).
2. The builder processes the paths to create nested structures, assigning icons based on the provided map.
3. The resulting menu structure is validated for correct nesting and icon presence.

### Testing filtering and sorting
1. Call `ContextMenuBuilder.build` with options that include visibility and enabled predicates.
2. The builder filters out options that do not meet the criteria and sorts the remaining options according to their `order` property.

### Testing execution context
1. Call `ContextMenuBuilder.build` with an option whose `run` function captures the context.
2. After building, the resulting node's `run` function is executed.
3. The captured context (`c.kind`) is asserted against the context provided during the build phase.

### Testing registry operations
1. Instantiate `ContextMenuRegistry<Ctx>`.
2. Call `registry.register()` to add an option and capture the returned removal function.
3. Call `registry.register()` again with the same ID to test replacement.
4. Call `registry.build()` to verify the replacement took effect.
5. Call the captured removal function to delete the option.
6. Call `registry.build()` again to verify the option is gone.

## Changing it
### Modifying path splitting logic
1. Locate `ContextMenuBuilder.splitPath` usage within the tests.
2. Adjust the expected output in the `it('splits paths on "/" and drops empty parts', ...)` test case to reflect new splitting rules.

### Changing menu building behavior
1. Modify the input options array passed to `ContextMenuBuilder.build` in the `it('nests options under submenus by path, ...)` test.
2. Update the assertions to check the resulting structure (e.g., expected labels, icon presence) based on the new input.

## Contracts & pitfalls
- The `option` helper function always defaults `run` to `() => {}` if not explicitly provided in `extra`.
- `ContextMenuBuilder.build` relies on the context object (`{ kind: string }`) being present to evaluate visibility/enabled predicates.
- `ContextMenuRegistry` replacement behavior is that the new option completely overrides the old one for the same ID.

## Configuration
No configuration.
