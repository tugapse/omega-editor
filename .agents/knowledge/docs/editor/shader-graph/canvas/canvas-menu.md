# CanvasMenu (`editor/shader-graph/canvas/canvas-menu.ts`)

This component renders the right-click context menu for the canvas, displaying a list of actionable menu items and handling its positioning and dismissal.

## Look here to
- How to change the default size of the canvas menu?
- Where is the logic for ensuring the menu stays inside the canvas area?
- How do I trigger the menu to close when Escape is pressed?
- What inputs are required to display the menu items?

## Not here
- The definition of a `MenuItem` structure: defined in this file.
- The implementation of `placeInside`: imported from ../palette/palette-place.
- The logic for handling the click event on a specific menu item: handled via the `pick` output.

## How it works
### Initialization and Sizing
1. `ngAfterViewInit` runs: It finds the menu element and its parent.
2. `measure` function is called: It sets the component's internal `area` signal using the parent's client dimensions and sets the component's `size` signal using its own dimensions.
3. `ResizeObserver` is initialized: It observes both the menu element and its parent, calling `measure` whenever either resizes.
4. Focus is set: The first button inside the menu is focused.

### Menu Positioning Calculation
1. The `place` computed signal determines the menu's final position.
2. If the `area` signal has a value, `placeInside` is called using the component's input coordinates (`this.x()`, `this.y()`) and size, constrained by the canvas area.
3. If `area` is null, the menu uses the raw input coordinates (`this.x()`, `this.y()`).

### Menu Interaction
1. The menu renders a list of items based on the `items()` input.
2. Clicking a button emits the `pick` event with the selected item's ID.
3. Pressing Escape or clicking outside the menu area (handled by host attributes) emits the `close` event.

## Changing it
### Adjusting Menu Size
1. Modify the default size within the `size` signal initialization in `CanvasMenu`.
2. If dynamic sizing based on content is needed, adjust the logic within the `measure` function or the `size` signal handling.

### Changing Menu Dismissal Behavior
1. Modify the `host` attribute binding for `(keydown.escape)` to change the emitted event or action.
2. Modify the `host` attribute binding for `(pointerdown)` or `(contextmenu)` to alter how propagation is stopped.

## Contracts & pitfalls
- The `items` input must be provided and must be an array of `MenuItem` objects.
- The component relies on the parent element having a defined size for accurate positioning via `placeInside`.
- The menu relies on the `ResizeObserver` correctly capturing changes to both itself and its parent element.
- The component assumes the existence of `placeInside` from `../palette/palette-place`.

## Configuration
No configuration.
