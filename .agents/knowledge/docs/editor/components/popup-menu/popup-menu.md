# PopupMenu (`src/editor/components/popup-menu/popup-menu.ts`)

This component renders a fixed, screen-positioned popup menu, handling its positioning, closing events (outside click, escape, blur), and executing actions defined by its menu items.

## Look here to
- How to control the initial screen position (x and y coordinates) of the popup menu.
- Where to implement the logic for what happens when a user selects a menu item (`MenuNode`).
- How to ensure the menu closes when the user clicks outside of it or presses Escape.
- How to determine if a submenu should flip horizontally based on screen width.

## Not here
- The structure or definition of a menu item: defined in [editor/context-menu/context-menu.model.md](/editor/context-menu/context-menu.model.md).
- The specific rendering of the menu list itself: handled by the child component, PopupMenuList.

## How it works
### Initialization and Positioning
1. The component receives required viewport coordinates (`x`, `y`) and a list of `items` (`MenuNode[]`) via inputs.
2. In `ngAfterViewInit`, the component measures its rendered width and height.
3. It calculates the final `left` and `top` positions, ensuring they stay within screen boundaries (respecting `EDGE`).
4. It sets the `pos` signal and determines the `flip` signal based on whether the menu extends past the right edge of the window.

### Executing a Menu Item
1. When the child `editor-popup-menu-list` emits `(picked)`, the `run` method is called with the selected `MenuNode`.
2. The `closed` output is emitted immediately.
3. The optional `node.run?.()` function is executed, and any errors are caught and logged.

### Closing the Menu
1. The `onOutside` host listener triggers `closed.emit()` if a `mousedown` event occurs outside the element's bounds.
2. The `onEscape` host listener triggers `closed.emit()` on a `keydown.escape` event.
3. The `onBlur` host listener triggers `closed.emit()` when the component loses focus.

## Changing it
### Adjusting Menu Positioning Logic
1. Modify the calculation within `ngAfterViewInit` to change how `left` or `top` are constrained (e.g., changing `EDGE` or the boundary checks).
2. Update the constants `SUBMENU_ROOM` or `EDGE` if the required spacing or margin changes.

### Changing Menu Item Execution Behavior
1. Modify the `run` method to change how the `node.run?.()` execution is handled (e.g., adding retry logic or different error handling).
2. Ensure any changes to `MenuNode` execution logic are reflected in the consuming code that provides the `items` input.

## Contracts & pitfalls
- The `x` and `y` inputs must be provided, as they are marked as required.
- The component relies on the DOM being fully rendered before calculating initial positions in `ngAfterViewInit`.
- The `MenuNode` objects passed in must correctly implement the optional `run` function if asynchronous execution is expected.
- The component relies on `window.innerWidth` and `window.innerHeight` being accurate for boundary calculations.

## Configuration
No configuration.
