# context-menu.model.spec.ts (`src/editor/context-menu/context-menu.model.spec.ts`)

This file contains unit tests verifying the behavior of the context menu model functions, including path splitting, menu building, option visibility/disabling, and option registration/replacement.

## Look here to
- verify how `splitMenuPath` handles various path string formats
- test the logic of `buildMenu` when options are nested via paths (e.g., 'Camera/Align with view')
- check the filtering and ordering logic for options based on `visible` and `enabled` predicates
- confirm that options execute with the correct context object (`Ctx`)
- understand how `ContextMenuRegistry` handles registering, replacing, and removing options with the same ID

## Not here
- The actual implementation of `buildMenu` or `ContextMenuRegistry` logic (see `./context-menu.model`).
- Definitions for `ContextMenuOption` or `Ctx` structure (see `./context-menu.model`).

## How it works
### Testing path splitting
1. Call `splitMenuPath` with a path string (e.g., ' A // B / ').
2. Assert the resulting array matches the expected clean parts (e.g., `['A', 'B']`).

### Testing menu nesting and icons
1. Call `buildMenu` providing an array of options and a map of group icons.
2. Assert the resulting menu structure contains the correct labels and that the correct icon is associated with the submenu node.

### Testing option visibility and disabling
1. Call `buildMenu` providing options with `visible` or `enabled` functions.
2. Assert the final menu only contains options where the predicates evaluate to true, and that disabled options are correctly marked.

### Testing option execution context
1. Call `buildMenu` with an option whose `run` function captures the context.
2. Execute the resulting option's `run` method.
3. Assert the captured context matches the context provided during menu building.

### Testing option registry lifecycle
1. Instantiate `ContextMenuRegistry`.
2. Call `registry.register` to add an option.
3. Call `registry.register` again with the same ID to test replacement.
4. Assert the menu reflects the replaced option.
5. Call the returned removal function to test option deletion.

## Changing it
### Adjusting path splitting behavior
1. Modify the test case calling `splitMenuPath` to reflect the desired input/output behavior.
2. If the underlying logic needs changing, modify `./context-menu.model` and update the relevant test assertions here.

### Modifying menu filtering rules
1. Change the predicates used in the test options (e.g., modify the `visible` function in the test setup).
2. Update the assertions in the test case to expect the new filtering outcome.

## Contracts & pitfalls
- The test suite assumes that `buildMenu` correctly processes the provided options array according to the logic defined in `./context-menu.model`.
- The test for option execution relies on the `run` function being called correctly with the context object (`Ctx`).
- The `ContextMenuRegistry` contract is tested by ensuring replacement overwrites previous entries and removal clears the entry.

## Configuration
No configuration.
