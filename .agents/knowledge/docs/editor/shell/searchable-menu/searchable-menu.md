# SearchableMenuComponent (`src/editor/shell/searchable-menu/searchable-menu.ts`)

This component renders an interactive, searchable list of menu items, managing its visibility and emitting events upon selection or external dismissal.

## Look here to
- How to pass the list of items to display in the menu (`items` input).
- How to control the menu's visibility state (`isOpen` input).
- Where to handle the selection of a menu item and trigger the `itemSelected` event.
- How to implement logic to close the menu when clicking outside of it (`onDocumentClick`).
- How to modify the filtering logic based on the search query.

## Not here
- The definition of a menu item structure (`MenuItem` interface) is defined here, but its usage context might be elsewhere.
- The internationalization strings used (`tr`) are sourced from [i18n/i18n.md].

## How it works
### Rendering and Filtering
1. The component receives `items` via `@Input()`.
2. The `filteredItems` getter is called to determine the list to display. If `searchQuery` is empty, it returns all `items`; otherwise, it filters `items` where `name`, `description`, or `type` contains the lowercase search query.
3. The `onSearch` method updates `searchQuery` whenever the input field changes, triggering a re-evaluation of `filteredItems`.

### Menu Dismissal (External Click)
1. The `@HostListener('document:click')` triggers `onDocumentClick`.
2. If `isOpen` is true, it checks if the click target is outside the component's native element using `elementRef.nativeElement.contains(event.target)`.
3. If the click is outside, `closeMenu.emit()` is called.

### Item Selection
1. When an item is selected, `selectItem` is called.
2. `event.stopPropagation()` prevents propagation.
3. `itemSelected.emit(item)` fires the selection event.
4. `closeMenu.emit()` is called to hide the menu.
5. `searchQuery` is reset to clear the search field.

## Changing it
### Modifying Search Filtering Criteria
1. Update the logic within the `filteredItems` getter to include new fields from `MenuItem` in the filtering condition.
2. Ensure the new field is accessible on the `MenuItem` interface if it is not already.

### Changing Menu Position
1. Modify the `@Input()` bindings for `menuX` and `menuY` to accept different coordinate sources or calculation logic.

## Contracts & pitfalls
- The `filteredItems` getter relies on `MenuItem.description` potentially being null/undefined, hence the use of `(b.description! || '').toLowerCase()`.
- `onDocumentClick` relies on `elementRef` correctly capturing the component's boundaries for accurate "outside" detection.
- `selectItem` explicitly calls `event.stopPropagation()` to prevent other listeners from interfering with the selection event flow.

## Configuration
No configuration.
