# IconDropdown (`app/components/icon-dropdown/icon-dropdown.ts`)

This component renders an icon button that controls a dropdown list, managing its visibility and positioning relative to the host element.

## Look here to
- How to change the positioning logic for the dropdown list when it opens.
- Where to hook into the selection event when an item is picked from the dropdown.
- How to prevent the dropdown from staying open when clicking outside the component.
- Where to set the required icon name and optional label for the button.

## Not here
- The definition of the `Icon` component itself ([../icon/icon.md]).
- The structure or definition of items within the dropdown ([../dropdown/dropdown.md]).

## How it works
### Opening the dropdown
1. `toggle()` is called, which checks the current state of `this.open()`.
2. If open, `this.open.set(false)` closes it.
3. If closed, `this.host.nativeElement.getBoundingClientRect()` is called to get the button's position.
4. `this.position` is set to `{ top: rect.bottom + 2, right: Math.max(4, window.innerWidth - rect.right) }`.
5. `this.open.set(true)` opens the dropdown.

### Closing on outside click
1. The `@HostListener('document:mousedown')` triggers `onOutside(event)`.
2. If `this.open()` is true AND the click target is not contained within `this.host.nativeElement`, then `this.open.set(false)` closes the dropdown.

### Closing on Escape key
1. The `@HostListener('document:keydown.escape')` triggers `onEscape()`.
2. `this.open.set(false)` closes the dropdown.

### Picking an item
1. `pick(item)` is called with a `DropdownItem`.
2. `this.open.set(false)` closes the dropdown.
3. `this.itemSelected.emit(item)` notifies listeners of the selection.

## Changing it
### Adjusting dropdown positioning
1. Modify the calculation within `toggle()`: `this.position.set({ top: rect.bottom + 2, right: Math.max(4, window.innerWidth - rect.right) })`.
2. This change affects how the dropdown is rendered in `icon-dropdown.html`.

### Changing the selection callback
1. Modify the `pick(item)` method to change the emitted value or trigger different side effects.
2. Ensure any consuming component correctly listens to `itemSelected`.

## Contracts & pitfalls
- The component relies on `this.host` being a valid `HTMLElement` for accurate positioning calculations.
- The `toggle()` method calculates the position based on `window.innerWidth`, which assumes a standard browser environment.
- The `onOutside` listener relies on `event.target` being a `Node` type.

## Configuration
No configuration.
