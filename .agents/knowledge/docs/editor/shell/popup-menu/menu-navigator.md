# MenuNavigator (`src/editor/shell/popup-menu/menu-navigator.ts`)

This class manages the state and navigation logic for a hierarchical menu structure, handling both mouse pointer interactions and keyboard input across multiple nested submenus.

## Look here to
- How to programmatically reset the menu state with a specific starting row.
- Where to find the logic for opening or closing a submenu based on pointer hover.
- How to implement custom keyboard navigation (e.g., ArrowRight/ArrowLeft behavior).
- What determines if a menu item is selectable or navigable (`MenuNavigator.usable`).

## Not here
- The structure or definition of menu items: defined in `MenuNode` from [editor/shell/context-menu/context-menu.model.md](/editor/shell/context-menu/context-menu.model.md).
- The specific visual rendering of the menu: this component manages state, not presentation.

## How it works
### Pointer Hover Flow
1. `hover(level, index)` is called when the pointer enters a row.
2. `cancel()` clears any existing timer.
3. `lit` is set to `{ level, index }`.
4. If the node has children and is not already open, a `setTimeout` is scheduled to call `show(level, index)` after `SUBMENU_DELAY` (180ms).
5. `show(level, index)` is executed, updating the `open` signal to include the current `index` at `level` if the node has children.

### Keyboard Navigation Flow
1. `key(event)` is called upon a key press.
2. It first checks for specific keys ('ArrowDown', 'ArrowUp', 'Home', 'End', 'ArrowRight', 'ArrowLeft', 'Escape', 'Enter', ' ').
3. For directional keys, `move()` is called, which clears timers, updates `open` state (closing deeper menus), and calls `light()` to set the new `lit` state.
4. For 'Enter' or ' ', it checks if the node is usable and has children; if so, `enter()` is called to descend into the submenu. Otherwise, it returns a 'pick' result.
5. For other single-character keys, `startingWith()` finds the next matching node, and `move()` is called.

### Submenu Descent Flow
1. `enter({ level, index })` is called when the user selects a node with children.
2. It calls `show(level, index)` to open the submenu.
3. It then calls `light(level + 1, ...)` to set the focus to the first usable row of the newly opened submenu.

## Changing it
### Adjusting Submenu Delay
1. Modify the `SUBMENU_DELAY` constant at the top of the file to change the time before a submenu opens on hover.

### Modifying Keyboard Movement Logic
1. To change how 'ArrowRight' behaves, modify the logic inside `key()` for `case 'ArrowRight'`.
2. To change how the menu closes on 'Escape', modify the logic inside `key()` for `case 'Escape'`.

## Contracts & pitfalls
- The `MenuNavigator` relies on `MenuNode` having a `disabled` boolean property for `MenuNavigator.usable` to function correctly.
- The `levels` computed property relies on the `open` signal containing valid indices corresponding to nodes that possess `children`.
- Keyboard navigation (`step` and `startingWith`) assumes a circular structure for iteration when wrapping around the menu items.
- The `hover` function relies on `SUBMENU_DELAY` to prevent immediate submenu opening.

## Configuration
No configuration.
