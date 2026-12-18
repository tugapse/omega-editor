# IconDropdown (`src/app/components/icon-dropdown/icon-dropdown.ts`)

This component renders an icon button that controls a dropdown menu, managing its visibility, positioning, and item selection based on user interaction.

## Look here to
- How to change the positioning logic when the dropdown opens?
- Where is the logic to close the dropdown when clicking outside?
- How to trigger the selection event when a user picks an item?
- What inputs are required to display the icon and its options?

## Not here
- The visual representation of the icon itself: handled by [Icon](/src/app/components/icon/icon.md).
- The structure and definition of the items available in the dropdown: defined by `DropdownItem` from [DropdownItem](/src/app/components/dropdown/dropdown.md).

## How it works
### Opening the dropdown
1. The user interacts with the component (implied trigger, though not shown in flow).
2. `toggle()` is called, which checks the current state of `this.open()`.
3. If closed, `this.host.nativeElement.getBoundingClientRect()` is called to get the host element's position.
4. `this.position` is set to calculate the dropdown's location (2px below the bottom edge, right-aligned).
5. `this.open` is set to `true`.

### Closing on outside click
1. The `@HostListener('document:mousedown')` fires.
2. `onOutside()` checks if `this.open()` is true AND if the click target is outside `this.host.nativeElement`.
3. If both conditions are met, `this.open` is set to `false`.

### Closing on Escape key
1. The `@HostListener('document:keydown.escape')` fires.
2. `onEscape()` sets `this.open` to `false`.

### Item Selection Flow
1. A user interacts with an item, triggering `pick(item: DropdownItem)`.
2. `this.open` is set to `false`.
3. `this.itemSelected.emit(item)` is called, notifying consumers of the chosen item.

## Changing it
### Adjusting dropdown placement offset
1. Modify the value `2` in `this.position.set({ top: rect.bottom + 2, ... })` within `toggle()`.
2. Modify the value `4` in `this.position.set({ ..., right: Math.max(4, window.innerWidth - rect.right) })` within `toggle()` to change the minimum right margin.

### Changing the outside click detection logic
1. Modify the condition `!this.host.nativeElement.contains(event.target as Node)` within `onOutside()` to change what constitutes an "outside" click.

## Contracts & pitfalls
- The component relies on `this.host.nativeElement` being a valid DOM element for accurate positioning calculations in `toggle()`.
- The component assumes `window.innerWidth` is available and reliable for positioning calculations.
- Consumers must handle the `itemSelected` output to react to selection changes.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning state changes must be driven by input changes or explicit signal updates.

## Configuration
No configuration.
