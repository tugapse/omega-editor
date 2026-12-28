# MenuNavigator (`src/editor/shell/popup-menu/menu-navigator.ts`)

This class manages the state and navigation logic for a hierarchical menu structure, handling both pointer (hover) and keyboard input across multiple nested levels.

## Look here to
- How to change the delay before a submenu opens on hover (`SUBMENU_DELAY`).
- Where to modify the logic for moving between menu items using arrow keys (`key` method).
- How to reset the entire menu state with a new set of items (`reset`).
- How to determine if a specific row is currently highlighted or if its submenu is open (`isLit` and `isOpen`).
- How to implement custom logic for item selection or navigation based on keyboard events.

## Not here
- The structure or definition of a menu item (`MenuNode` is defined in [editor/shell/context-menu/context-menu.model.md](/editor/shell/context-menu/context-menu.model.md)).
- The text processing utilities used for searching labels (`SearchText` is imported from [editor/shared/search-text.md](/editor/shared/search-text.md)).
- The definition of the menu structure itself (the input `MenuNode[]`).

## How it works
### Pointer Hover Flow
1. `hover(level, index)` is called when the pointer enters a row.
2. `cancel()` is called to clear any existing hover timers.
3. `this.lit.set({ level, index })` sets the current row as lit.
4. If the node has children and is not already open, a `setTimeout` is scheduled to call `show(level, index)` after `SUBMENU_DELAY`.

### Pointer Leave Flow
1. `leave()` is called when the pointer exits the menu.
2. `cancel()` is called to clear any pending hover timers.
3. `this.lit.set(null)` clears the currently lit row.

### Submenu Opening Flow
1. `show(level, index)` is called (either by hover timeout or keyboard entry).
2. `cancel()` is called.
3. It checks if the node has children and is usable; if so, it updates `this.open` by appending the current `index` to the list of open levels.

### Keyboard Navigation Flow
1. `key(event)` is the entry point for keyboard input.
2. It first checks for specific key mappings ('ArrowDown', 'ArrowUp', 'Enter', etc.) and calls internal methods like `move`, `enter`, or `back`.
3. If the key is not a special command, it checks if the label starts with the pressed key using `startingWith`.
4. If a match is found, `move` is called; otherwise, `null` is returned.
5. `move(level, index)` clears existing timers, updates `this.open` to close deeper menus, and calls `light(level, index)`.

### Entering a Submenu Flow
1. `enter({ level, index })` is called, typically after pressing Enter on a node.
2. It verifies the node is usable and has children.
3. If valid, it calls `show(level, index)` to open the submenu.
4. It then calls `light(level + 1, index)` to set the focus to the first usable row of the new submenu.

## Changing it
### Adjusting Submenu Hover Timing
1. Modify the constant `SUBMENU_DELAY` at the top of the file to change the required hover time in milliseconds.

### Modifying Keyboard Movement Logic
1. Locate the `key(event)` method.
2. Change the logic within the `switch` statement for 'ArrowDown', 'ArrowUp', 'Home', or 'End' to alter how `this.step` is called or how the result is returned.

### Changing Menu Reset Behavior
1. Modify the `reset(items, first)` method.
2. Adjust the condition `if (first) this.light(0, this.step(items, -1, 1));` if the initial focus behavior needs to change when the menu is first loaded.

## Contracts & pitfalls
- `MenuNavigator.usable(node)` must correctly determine if a `MenuNode` is active; if `node.disabled` is true, it must be treated as unusable regardless of other properties.
- The `levels` computed property relies on `this.open()` being an ordered list of indices corresponding to nested submenus; modifying `this.open` outside of `show` or `back` risks an inconsistent menu structure.
- Keyboard navigation relies on `step` wrapping around the available nodes; ensure that `MenuNode` labels are consistent if wrap-around behavior is unexpected.
- The pointer logic assumes that if `this.open().length <= level`, the menu structure is flat at that depth, preventing invalid submenu opening attempts.

## Configuration
No configuration.
