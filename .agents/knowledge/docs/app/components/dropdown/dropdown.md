# DropdownComponent (`app/components/dropdown/dropdown.ts`)

This file implements a reusable Angular component responsible for displaying a selectable list of items and managing its open/close state based on user interaction.

## Look here to
- How to trigger the dropdown to open or close programmatically?
- Where is the logic to close the dropdown when the user clicks outside of it?
- How to pass in the list of options and the currently selected item to the component?
- How to capture the selection event from the dropdown?

## Not here
- The structure definition for a dropdown item: defined by the `DropdownItem` interface.
- The translation mechanism used for labels: handled via `scoped` from [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Initialization and Cleanup
1. The component initializes by setting up a global `mouseup` event listener on the `document` during `ngOnInit`.
2. This listener checks if `this.isOpen` is true; if so, it sets `this.isOpen` to false, closing the dropdown.
3. During `ngOnDestroy`, the component removes the global `mouseup` listener to prevent memory leaks.

### Item Selection Flow
1. A user interaction triggers the `selectItem(item: DropdownItem)` method.
2. Inside `selectItem`, `this.selectedItem` is updated to the chosen `item`.
3. The `itemSelected` event is emitted with the chosen `item`.
4. Finally, `this.isOpen` is set to false, closing the component.

## Changing it
### Modifying the outside-click closing behavior
1. Adjust the logic inside the `mouseListener` function within `ngOnInit` to change the condition for closing the dropdown.
2. Ensure that any modifications to `this.isOpen` are reflected correctly in the template binding.

## Contracts & pitfalls
- The component relies on the global `document` object for its outside-click detection, which is a side effect managed in `ngOnInit` and `ngOnDestroy`.
- The `selectedItem` input is expected to conform to the `DropdownItem` structure.
- The `itemSelected` output is expected to receive a `DropdownItem` object.

## Configuration
No configuration.
