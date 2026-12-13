# HomeMenu (`app/components/home/project-dialogs/home-menu.ts`)

This component renders a contextual menu displaying a list of selectable items, handling positioning, user interaction, and automatic closing when the user clicks outside or presses Escape.

## Look here to
- change the minimum width or padding of the menu container
- adjust the logic for calculating the menu's position (`left()` or `top()`) based on screen boundaries
- modify the visual representation or behavior when a menu item is selected (`pick` method)
- implement custom logic for when the menu should close (e.g., on specific key presses other than Escape)

## Not here
- The definition of what constitutes a menu item: this is defined by the `HomeMenuItem` interface.
- The logic for triggering the menu's appearance or initial positioning: this component only renders the menu once it is provided with `items()`, `x()`, and `y()`.

## How it works
### Rendering the Menu
1. The component renders a `div` with the class `menu`, positioned absolutely using `left()` and `top()` derived from input coordinates.
2. It iterates over the `items()` input array.
3. For each item, it renders a `<button>` element.
4. If `item.separated` is true, a separator `div` is rendered before the button.
5. Clicking a button calls `pick(item, $event)`, which emits the item's ID via `picked` and emits `closed`.

### Handling External Clicks and Focus Loss
1. The `@HostListener('document:mousedown')` captures clicks anywhere on the document. If the click target is outside the component's host element, `closed` is emitted.
2. The `@HostListener('document:keydown.escape')` emits `closed` when the Escape key is pressed.
3. The `@HostListener('window:blur')` and `@HostListener('window:resize')` emit `closed` when the window loses focus or resizes.

## Changing it
### Adjusting Menu Sizing and Positioning
1. Modify the CSS within the component's styles block to change `min-width` or padding on the `.menu` class.
2. If the boundary checks need modification, update the `Math.max` and `Math.min` logic inside the `left()` or `top()` methods.

### Changing Selection Behavior
1. Modify the `pick` method to execute custom logic before or after emitting `picked.emit(item.id)`.
2. If the menu should not close automatically upon selection, remove the `this.closed.emit()` call from the `pick` method.

## Contracts & pitfalls
- The `items()` input must always provide an array conforming to `HomeMenuItem`, which requires `id`, `label`, and `icon`.
- The component relies on the host element being correctly positioned on the screen for `left()` and `top()` to function as expected.
- The `pick` method explicitly calls `event.stopPropagation()` to prevent the click from triggering the `onOutside` listener immediately.
- The menu closing logic relies on `window.innerWidth` and `window.innerHeight` being accurate at the time of the listener firing.

## Configuration
No configuration.
