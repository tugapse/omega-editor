# MenuBarSpec (`editor/shell/menu-bar/menu-bar.spec.ts`)

This file contains unit tests for the `MenuBar` component, verifying its interaction logic, state changes, and event handling when displaying context menus.

## Look here to
- verify how the `MenuBar` component opens and closes based on mouse events (mouseenter vs mousedown).
- test the keyboard navigation flow (ArrowRight, Enter) for menu selection.
- check if the menu state correctly updates when the input `menus` array changes.
- ensure that disabled menu items prevent execution but remain visible.

## Not here
- The definition of a menu item structure: defined in [editor/shell/context-menu/context-menu.model.md](/editor/shell/context-menu/context-menu.model.md).
- The implementation details of the `MenuBar` component itself: this is a test file.

## How it works
### Testing Menu Opening and Closing
1. Simulate `mouseenter` on a menu button (`button('file')`). The menu should not appear (`row('save')` is null).
2. Simulate `mousedown` on the menu button. The menu should appear (`row('save')` is not null).
3. Simulate `mouseup` on the menu button. The menu remains open.
4. Simulate `click` on the menu button. The menu remains open.
5. Simulate `mousedown` again on the menu button. The menu should close (`row('save')` is null).

### Testing Menu Item Selection
1. Simulate `mousedown` on the menu button to open the menu.
2. Simulate `mouseenter` on a different menu button (`button('edit')`). The menu state updates (e.g., `undo` becomes checked).
3. Simulate clicking a menu row (`row('save')`) to execute its action, which calls the mocked `save` function once, and then closes the menu.
4. Simulate releasing the mouse button on a menu row (`row('save')!`) after opening the menu, which triggers the action.

### Testing Keyboard Interaction
1. Simulate pressing 'F10' to test keyboard activation, expecting the default action to be prevented.
2. Simulate pressing 'ArrowRight' to navigate to the next item (`row('undo')` appears).
3. Simulate pressing 'Enter' while focused on an item to execute its action, calling `save` once.

## Changing it
### Modifying Menu Event Logic
1. Adjust the `fire` helper function to test different event types (e.g., `click` vs `mousedown`).
2. Update the `it` block assertions to check for different UI states after specific mouse events.

### Testing Keyboard Navigation
1. Modify the `press` helper function to simulate different key codes.
2. Update the test case to assert the correct menu item is highlighted after specific arrow key presses.

## Contracts & pitfalls
- The test suite relies on the `menus` input property being set up correctly in `beforeEach` to define the available menu structure.
- The test assumes that menu item execution is triggered by a `click` event on the row, or by releasing the mouse button after opening the menu.
- The test relies on the `save` spy being called exactly once when a menu item is successfully picked.

## Configuration
No configuration.
