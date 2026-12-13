# PopupMenuList (`editor/components/popup-menu/popup-menu-list.ts`)

This component renders a single level of a popup menu, allowing items to be picked and supporting submenus that open on hover.

## Look here to
- How to pass the list of menu items to the component
- How to trigger the `picked` event when an item is selected
- How to control the submenu opening direction using the `flip` input
- Where to find the definition of `MenuNode`

## Not here
- The definition of `MenuNode`: found in [editor/context-menu/context-menu.model.md](/editor/context-menu/context-menu.model.md).
- The HTML template structure: found in `./popup-menu-list.html`.
- The styling rules: found in `./popup-menu-list.scss`.

## How it works
### Rendering the menu list
1. The component receives an array of `MenuNode`s via the `items` input.
2. It renders its template, which iterates over these items.
3. When a user clicks an item, the `pick` method is called.
4. The `pick` method checks if the `node` is disabled or if it has children; if not, it emits the `node` via the `picked` output.

### Submenu behavior
- Submenus are designed to open beside their row, with the default behavior being to open to the left if `flip` is false.

## Changing it
### Modifying item selection logic
1. Update the `pick` method in `PopupMenuList` to change the condition for emitting the `picked` event (e.g., changing the check for `node.disabled` or `node.children`).
2. Ensure any consuming component correctly handles the `picked` output.

### Changing submenu flip direction
1. Modify the `flip` input default value or logic within `PopupMenuList` to alter the default submenu opening direction.

## Contracts & pitfalls
- The `items` input must always be provided (`input.required<MenuNode[]>`).
- The `pick` method explicitly stops event propagation (`event.stopPropagation()`) to prevent parent handlers from interfering.
- The `pick` method will ignore any `MenuNode` that is marked as disabled or that possesses children (indicating it is a parent/submenu trigger).

## Configuration
No configuration.
