# MenuNavigatorSpec (`editor/shell/popup-menu/menu-navigator.spec.ts`)

This file contains unit tests for the `MenuNavigator` class, verifying its behavior when navigating a hierarchical menu structure using keyboard and pointer inputs.

## Look here to
- verify how `MenuNavigator` handles keyboard navigation (ArrowUp, ArrowDown, Home, End) past disabled items.
- check the logic for entering and exiting submenus using keyboard commands (e.g., 'a' for 'Add').
- confirm the timing and conditions under which submenus open based on pointer hovering (`SUBMENU_DELAY`).
- test the interaction between keyboard navigation and pointer events (e.g., keeping a submenu open while moving the pointer).

## Not here
- The definition of the menu structure itself, which is defined as an array of `MenuNode` objects.
- The implementation details of `MenuNavigator`, which is tested here.
- The definition of `MenuNode`, which is imported from [editor/shell/context-menu/context-menu.model.md](/editor/shell/context-menu/context-menu.model.md).

## How it works
### Initial State and Keyboard Navigation
1. `beforeEach` sets up a fresh `MenuNavigator` instance and resets it with a predefined set of `items`.
2. `it('lights nothing for the pointer, and the first usable row for the keyboard')` tests the initial state: `lit()` returns empty unless explicitly reset with a pointer focus.
3. Keyboard navigation tests (`it('goes up and down past disabled rows...')`) simulate key presses (`nav.key(...)`) to check which node ID is currently "lit" based on movement logic, respecting disabled nodes.
### Submenu Interaction
1. `it('enters and leaves submenus')` simulates pressing a key to enter a submenu (e.g., 'a'), followed by arrow key movements, and finally using 'Escape' to close.
2. `it('picks with Enter, and opens what has a submenu')` tests that pressing 'Enter' on a node with children results in a 'moved' state, and subsequent navigation shows the submenu.
### Pointer Interaction
1. `it('opens a submenu under a resting pointer only')` simulates pointer hovering (`nav.hover(...)`) and uses `jasmine.clock().tick(SUBMENU_DELAY)` to verify that the submenu only opens after the required delay.
2. `it('keeps a submenu open while the pointer crosses other rows to reach it')` tests that the submenu remains open (`levels().length` remains > 1) even when the pointer moves to a different row, provided the delay is managed correctly.

## Changing it
### Adjusting Submenu Opening Delay
1. Modify the constant `SUBMENU_DELAY` in `menu-navigator.ts` (not this spec file).
2. Update the expected tick values in the pointer interaction tests in this spec file to match the new delay.
### Modifying Menu Structure
1. Change the `items` array definition within `beforeEach` to test a new menu layout.
2. Update assertions in tests like `it('goes up and down past disabled rows...')` to reflect the new structure's expected navigation paths.

## Contracts & pitfalls
- The navigation logic relies heavily on `jasmine.clock()` being installed and uninstalled correctly around tests involving timing (`SUBMENU_DELAY`).
- Navigation behavior (e.g., what happens when pressing keys not recognized by `nav.key()`) is expected to return `null` or specific state objects.
- The `lit()` function returns an array of node IDs, which is the primary observable state for keyboard focus.
- Submenu opening is strictly dependent on the `SUBMENU_DELAY` timing mechanism when using pointer events.

## Configuration
No configuration.
