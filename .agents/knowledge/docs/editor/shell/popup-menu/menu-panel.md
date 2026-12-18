# MenuPanel (`src/editor/shell/popup-menu/menu-panel.ts`)

This component renders a single panel within a menu structure, which can be the top-level menu or a submenu, handling display positioning and user interaction logic.

## Look here to
- How to control the positioning of the menu panel using `MenuAnchor` and screen dimensions.
- Where to modify the logic for scrolling to a lit menu row when the panel is visible.
- How to handle the selection of a menu item when dragging is enabled (`dragPick`).
- What to do when a menu item has children versus when it is a terminal action.

## Not here
- The definition of a menu item structure: See [editor/shell/context-menu/context-menu.model.md](/editor/shell/context-menu/context-menu.model.md) for `MenuNode`.
- The navigation logic for showing submenus: See the `MenuNavigator` instance passed via the `nav` input.

## How it works
### Initialization and Positioning
1. The component initializes by injecting `ElementRef` to access its native DOM element.
2. In `ngAfterViewInit`, the component calculates its size and calls `MenuPlacement.place` using the provided `anchor()` function and window dimensions to set the internal `place` signal.

### Keyboard Scrolling Effect
1. An `effect` runs whenever `nodes()` or `nav()` changes.
2. It finds the index of the node that `nav().isLit(this.level(), i)` indicates is lit.
3. If an index is found, it calls `this.row(index)?.scrollIntoView({ block: 'nearest' })` to scroll the corresponding row into view.

### User Interaction Flow
1. If `dragPick` is true, the `release` method checks for a left-click (`event.button === 0`) on a non-child node. If true, it calls `choose(node, 0)`.
2. The `choose` method checks if the `node.disabled` flag is set; if so, it exits.
3. If the node has children (`node.children`), `this.nav().show(this.level(), index)` is called to open the submenu.
4. If the node is terminal (no children), `this.picked.emit(node)` fires the selection event.

## Changing it
### Adjusting Menu Item Selection Behavior
1. Modify the `protected choose` method to change the logic for when a node is picked versus when a submenu is shown.
2. If changing the terminal action, ensure the `picked` output is correctly consumed by the parent component.
3. If changing submenu navigation, ensure the `MenuNavigator` passed via the `nav` input is correctly configured for the new flow.

### Modifying Keyboard Shortcut Display
1. Change the logic within `protected shortcut(text: string)` to alter how platform-specific modifiers (Ctrl, Shift) are represented in the displayed text.
2. This relies on the global `IS_MAC` constant derived from `navigator.platform`.

## Contracts & pitfalls
- The component relies on the `nodes` input being an array of `MenuNode` objects, and `level` being a valid depth indicator.
- The `anchor()` input must return a function that provides the necessary positioning data for `MenuPlacement.place` to function correctly.
- The `effect` relies on `nav().isLit()` returning a meaningful index for scrolling to work as intended.
- The `release` method's behavior is strictly tied to `dragPick()` being true and the event being a left click on a non-child node.

## Configuration
No configuration.
