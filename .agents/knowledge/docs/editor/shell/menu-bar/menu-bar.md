# MenuBar (`src/editor/shell/menu-bar/menu-bar.ts`)

This component renders the main application menu bar, handling the display, navigation, and interaction logic for opening and closing menus triggered by mouse clicks or keyboard input.

## Look here to
- How to trigger the menu bar to open from a specific button index?
- Where is the logic for keyboard navigation (arrow keys, Enter, Escape) when a menu is open?
- How to define the structure and content of the menus displayed in the bar?
- How to handle closing the menu when the user clicks outside the menu bar area?
- Where is the logic that executes the selected menu item's action?

## Not here
- The definition of a menu item structure: found in [editor/shell/context-menu/context-menu.model.md](/editor/shell/context-menu/context-menu.model.md).
- The navigation logic for the popup menu itself: handled by `MenuNavigator` and `MenuStack`.

## How it works
### Opening the Menu Bar
1. The `show(index, fromKeyboard)` method is called, which retrieves the `BarMenu` and corresponding button from the input `menus()`.
2. It calculates the button's bounding rectangle to determine the anchor position.
3. `this.nav.reset(menu.items(), fromKeyboard)` initializes the menu navigator with the menu's items.
4. If no menu is currently open (`!this.open()`), a global `keydown` listener is added to the document.
5. `this.open` is set to `{ index, anchor: { ... } }` to display the menu.

### Keyboard Navigation Flow
1. The `onKey` handler is triggered by a global `document:keydown` listener.
2. It checks if a menu is open (`this.open()`).
3. It determines the action (`pick`, `close`, `after`, `before`) using `this.nav.key(event)`.
4. If the result is `pick`, `this.pick(result.node)` is called, which closes the menu and runs the action via `MenuStack.run(node)`.
5. If the result is `close`, `this.close()` is called.
6. If the result is `after` or `before`, `this.show()` is called to navigate to the next or previous menu item index, respectively.

### Closing the Menu
1. `close()` is called when the user releases the mouse (`onRelease`), clicks outside (`onOutside`), or the window loses focus (`onAway`).
2. `this.nav.leave()` is called to clean up the navigator state.
3. `this.held` and `this.open` signals are reset to `null`.
4. The global `keydown` listener is removed.

## Changing it
### Changing the Menu Bar's appearance or behavior on interaction
1. Modify the `BarMenu` interface if new properties are needed to describe a menu.
2. Update the `menus` input binding in the parent component to provide the new structure.
3. Adjust the logic within `show()` if the anchor calculation needs to change based on new menu properties.

### Modifying keyboard shortcuts for opening the bar
1. Change the selector in `@HostListener('document:keydown.f10', ['$event'])` to listen for a different key combination.
2. Adjust the logic inside `onMenuKey` to handle the new key event if necessary.

## Contracts & pitfalls
- The `menus` input must be provided and contain an array of `BarMenu` objects.
- The `BarMenu.items()` function must return an array of `MenuNode` objects when called by `show()`.
- The component relies on the existence of buttons within its host element (`this.el.nativeElement.querySelectorAll<HTMLElement>('button')`) to map indices to clickable elements.
- The `MenuStack.run(node)` call in `pick()` assumes that the `MenuNode` contains executable logic that `MenuStack` can process.

## Configuration
No configuration.
