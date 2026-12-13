# MenuItemComponent (`editor/components/menu-item/menu-item.ts`)

This component renders a single menu item, managing its open/close state via mouse events and emitting an event upon selection.

## Look here to
- How to configure the `MenuItem` structure passed into the component.
- How to trigger the `onItemClick` event when a user selects an item.
- Where to adjust the hover delay for menu visibility using `_debounceTime`.
- How to differentiate between root and non-root menu items using the `isRoot` input.

## Not here
- The definition of the `MenuItem` interface itself (it is defined in this file).
- The implementation details of the HTML template or SCSS styling.

## How it works
### Hovering to open menu
1. `onMouseEnter()` is called, which clears any pending `leaveTimeout` and sets `isOpen` signal to `true`.
2. `onMouseLeave()` is called, which sets a `leaveTimeout` using `_debounceTime` (250ms) to eventually set `isOpen` to `false`.

### Handling item click
1. `onItemClickHandler(clickedItem: MenuItem)` receives the clicked item.
2. It checks if the clicked item is a parent item (`currentItem.items` exists and has items) AND if the clicked item's ID matches the parent's ID. If both are true, the click is ignored (preventing navigation when clicking the parent itself).
3. Otherwise, `onItemClick.emit(clickedItem)` is called, which signals the selection to the parent component.

## Changing it
### Adjusting hover timing
1. Modify the private field `_debounceTime` within `MenuItemComponent` to change the delay before the menu closes on mouse leave.

### Modifying click behavior
1. Change the logic inside `onItemClickHandler` to alter when `onItemClick.emit(clickedItem)` is called, potentially adding or removing the check for parent item self-selection.

## Contracts & pitfalls
- The `item` input must always be provided (`input.required<MenuItem>()`).
- If `currentItem.items` exists and is non-empty, clicking the parent item itself (`clickedItem.id === currentItem.id`) will result in no action.
- The component relies on the external caller to handle the menu tree closing logic after `onItemClick` is emitted, as the component itself emits the event upon final selection.

## Configuration
No configuration.
