# SearchableMenuComponent (`src/editor/components/searchable-menu/searchable-menu.ts`)

This component renders an interactive, searchable menu list, managing its visibility and handling item selection events.

## Look here to
- How to pass in the list of items to display in the menu
- How to trigger the menu to close when clicking outside of it
- Where to implement custom filtering logic for the displayed items
- How to emit the selected item when a user clicks on a menu entry

## Not here
- The definition of `MenuItem` structure: defined within this file.
- The internationalization translation map: handled by `scoped` from [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Filtering Items
1. The `filteredItems` getter is accessed when the component state changes.
2. If `this.searchQuery` is empty, the getter returns the full `this.items` array.
3. If `this.searchQuery` is present, it converts the query to lowercase and filters `this.items`, keeping items where the name, description (if present), or type contains the lowercase query.

### Closing Menu on External Click
1. The `@HostListener('document:click')` hook captures all document clicks.
2. If `this.isOpen` is false, the listener does nothing.
3. If `this.isOpen` is true, it checks if the click target is outside the component's element using `this.elementRef.nativeElement.contains(event.target)`.
4. If the click is outside, `this.closeMenu.emit()` is called.

### Selecting an Item
1. The `selectItem` method is called when an item is clicked.
2. It calls `event.stopPropagation()` to prevent propagation.
3. It emits the selected `MenuItem` via `this.itemSelected.emit(item)`.
4. It emits a close signal via `this.closeMenu.emit()`.
5. It resets `this.searchQuery` to an empty string.

## Changing it
### Modifying Search Filtering Logic
1. Update the logic inside the `filteredItems` getter in `SearchableMenuComponent`.
2. Ensure the comparison logic correctly handles null or undefined values if the structure of `MenuItem` changes.

### Changing Menu Visibility Control
1. Modify the logic within `onDocumentClick` to change the condition under which `this.closeMenu.emit()` is called (e.g., adding checks for specific element types).

## Contracts & pitfalls
- The `MenuItem` interface requires `id`, `type`, `path`, and `name` to be present. `description` is optional (indicated by `description!`).
- `onDocumentClick` relies on `this.elementRef.nativeElement` accurately representing the component's DOM boundary.
- `selectItem` explicitly calls `event.stopPropagation()`, meaning external handlers listening on the menu container might not receive the click event.

## Configuration
No configuration.
