# PopupMenu (`src/editor/shell/popup-menu/popup-menu.ts`)

This component renders a context menu that remains on screen, handles keyboard navigation, and closes upon selection, escape, or clicking outside its bounds.

## Look here to
- How to change the coordinates (x, y) where the popup menu opens.
- Where to hook into the menu selection process to execute an action (`pick`).
- How to prevent global key events from interfering with the menu while it is open.
- What triggers the menu to close when the user clicks outside of it.

## Not here
- The structure or definition of menu items: defined in `MenuNode` ([editor/shell/context-menu/context-menu.model.md]).
- The logic for navigating through the menu items: handled by `MenuNavigator`.
- The visual stacking of menus: managed by `MenuStack`.

## How it works
### Initialization and Setup
1. The component initializes by calling `this.nav.reset(this.items())` in `ngOnInit` to load the provided menu items into the navigation state.
2. It attaches a global `keydown` listener to the document in `ngOnInit` to capture keyboard input for navigation.
3. On destruction (`ngOnDestroy`), it removes the global `keydown` listener and calls `this.nav.leave()`.

### Handling Keyboard Input
1. When a key event occurs, `onKey` is triggered.
2. `this.nav.key(event)` attempts to process the key against the current menu state.
3. If `result` is null, the event is ignored.
4. If `result.kind` is 'pick', `this.pick(result.node)` is called, which emits `closed` and runs the selected node via `MenuStack.run(node)`.
5. If `result.kind` is 'close', the `closed` output is emitted.

### Closing Mechanisms
1. Clicking outside the component area triggers `onOutside`, which emits `closed` if the target element is not contained within the component's native element.
2. The `onBlur` listener emits `closed` when the window loses focus.
3. Selecting an item via keyboard or mouse triggers `this.pick(node)`, which emits `closed`.

## Changing it
### Changing the menu items displayed
1. Update the `items` input property passed to `<editor-popup-menu>`.
2. Ensure the data conforms to the `MenuNode` structure defined in [editor/shell/context-menu/context-menu.model.md].

### Modifying the menu closing behavior
1. Adjust the logic within `onOutside` if the definition of "outside" needs refinement.
2. Modify the `onBlur` listener if focus loss should not always result in closure.

## Contracts & pitfalls
- The component relies on `MenuNavigator` to correctly interpret keyboard events against the provided `MenuNode[]`.
- The `closed` output is the primary mechanism for external components to know the menu is gone; all closing actions must emit this.
- The `onKey` listener uses `true` for capturing, meaning it runs before other listeners, which is critical for intercepting navigation keys.
- The component assumes that if `MenuStack.run(node)` is called, the resulting action is the desired final state change.

## Configuration
No configuration.
