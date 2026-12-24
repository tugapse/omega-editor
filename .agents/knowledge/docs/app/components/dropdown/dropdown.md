# DropdownComponent (`src/app/components/dropdown/dropdown.ts`)

This file implements a reusable Angular component (`DropdownComponent`) that displays a selectable list of items and manages its open/closed state, emitting an event upon selection.

## Look here to
- How to programmatically force the dropdown list to stay within the viewport when opening?
- Where is the logic to handle closing the dropdown when clicking outside of it?
- How do I pass in the list of available items or specify a pre-selected item?
- What is the structure (`DropdownItem`) expected for the items being displayed?

## Not here
- The translation strings used by the component are managed via the scoped object from ([i18n/i18n.md](/i18n/i18n.md)).
- The specific implementation of calculating the necessary viewport shift is in ([./dropdown-place](/src/app/components/dropdown/dropdown-place.md)).

## How it works
### Initializing and Listening for Clicks Outside
1. `ngOnInit` runs, setting up a `mouseup` listener on the `document`.
2. The listener checks if `this.isOpen` is true; if so, it sets `this.isOpen` to false, closing the component.
3. `ngOnDestroy` removes the `mouseup` listener to prevent memory leaks.

### Toggling and Positioning the Dropdown
1. `toggleDropdown` flips the `this.isOpen` state.
2. If `this.isOpen` becomes true, `afterNextRender` is called to execute `this.keepInWindow()`.
3. `keepInWindow` queries the component's host element for the list wrapper and the button.
4. It calls `listShift` (from `./dropdown-place`) to calculate necessary translation offsets based on viewport dimensions.
5. If offsets are calculated, `this.keepInWindow` applies the `transform` style to the list wrapper.

### Selecting an Item
1. `selectItem` receives a `DropdownItem`.
2. It sets `this.selectedItem` to the provided item.
3. It emits the `itemSelected` event with the item.
4. It sets `this.isOpen` to false, closing the dropdown.

## Changing it
### Adjusting Viewport Logic
1. Modify the `listShift` function in ([./dropdown-place](/src/app/components/dropdown/dropdown-place.md)) to change how viewport calculations are performed.
2. If the calculation logic changes, ensure `keepInWindow` correctly handles the resulting shift values.

### Changing Selection Behavior
1. Modify the `selectItem` method in `DropdownComponent` to alter what happens after an item is chosen (e.g., instead of setting `this.isOpen = false`, trigger another action).
2. Ensure any downstream consumers relying on `itemSelected` are updated if the emitted data changes.

## Contracts & pitfalls
- The component relies on the existence of elements with classes `.dropdown-items-wrapper` and `.dropdown-button` within its host element for `keepInWindow` to function.
- The `listShift` function must correctly return `{x: number, y: number}` or `{x: 0, y: 0}` for positioning to work.
- The `itemSelected` event expects a `DropdownItem` matching the `DropdownItem` interface structure.
- The component uses `ChangeDetectionStrategy.Eager`, meaning state changes are immediately processed, which is critical for the `afterNextRender` call in `toggleDropdown`.

## Configuration
No configuration.
