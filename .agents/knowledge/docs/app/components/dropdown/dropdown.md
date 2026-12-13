# DropdownComponent (`app/components/dropdown/dropdown.ts`)

This component renders an interactive dropdown menu, managing its open/closed state and emitting an event when an item is selected.

## Look here to
- How to pass the list of available options to the dropdown?
- How to trigger the dropdown to open or close programmatically?
- Where is the selection event emitted from the component?
- How is the component's state managed when the user clicks outside of it?

## Not here
- Internationalization strings: managed via the scoped translation object from [i18n/i18n.md].
- The structure of the items themselves: defined by the `DropdownItem` interface.

## How it works
### Initialization and Cleanup
1. `ngOnInit`: Sets up a global `mouseup` event listener on the `document` via `this.mouseListener`. This listener checks `this.isOpen` and closes the dropdown if it is currently open.
2. `ngOnDestroy`: Removes the global `mouseup` event listener to prevent memory leaks.

### Toggling and Selection
1. `toggleDropdown`: Flips the boolean state of `this.isOpen`.
2. `selectItem(item: DropdownItem)`: Sets the component's internal `selectedItem` to the provided `item`, emits the `itemSelected` event containing the `item`, and sets `this.isOpen` to `false`.

## Changing it
### Modifying the external click behavior
1. Update the logic inside the `this.mouseListener` function within `ngOnInit` to change the condition under which the dropdown closes (e.g., closing only if the click is outside a specific element).
2. Ensure the `document.addEventListener('mouseup', ...)` call in `ngOnInit` remains, and the corresponding `document.removeEventListener('mouseup', ...)` call in `ngOnDestroy` is maintained.

## Contracts & pitfalls
- The component relies on a global `mouseup` listener attached in `ngOnInit` which must be correctly detached in `ngOnDestroy` to avoid memory leaks.
- The `itemSelected` output event is emitted immediately upon calling `selectItem`, which also sets `isOpen` to `false`.
- The component uses `ChangeDetectionStrategy.Eager`, meaning state changes are immediately reflected without requiring manual change detection triggers.

## Configuration
No configuration.
