# CanvasMenu (`src/editor/node-graph/canvas/canvas-menu.ts`)

This component renders the right-click context menu for the canvas, positioning it correctly relative to the click event and handling its dismissal.

## Look here to
- How to change the default size of the canvas menu?
- Where is the logic to ensure the menu stays within the canvas boundaries?
- How do I trigger the menu selection via a button click?
- What happens when the menu is closed via the Escape key?

## Not here
- The definition of a menu item structure: defined by the `MenuItem` interface.
- The specific geometry calculation for clamping: handled by `placeInside` from `./geometry`.

## How it works
### Initializing and Sizing
1. The component initializes by calling `ngAfterViewInit()`.
2. Inside `ngAfterViewInit()`, it measures the element and its parent to set the initial `area` and `size` signals.
3. A `ResizeObserver` is created and attached to both the component's host element and its parent to update `area` and `size` whenever they change.
4. The component focuses the first button element upon initialization.

### Determining Menu Position (`place` computed)
1. The `place` computed property determines the final position (`Place`) of the menu.
2. If `area` is set, it calls `placeInside` using the input coordinates (`x`, `y`) and the component's `size` against the parent's `area` to clamp the position.
3. If `area` is null, it uses the raw input coordinates (`x`, `y`).

### User Interaction Flow
1. The menu renders buttons based on the `items` input.
2. Clicking a button emits the selected item's ID via the `pick` output.
3. The component's host element prevents default context menu behavior and stops propagation on pointer down.
4. Pressing the Escape key on the host element emits a signal via the `close` output.

## Changing it
### Modifying Menu Item Appearance
1. Update the `MenuItem` interface in `src/editor/node-graph/canvas/canvas-menu.ts` to add or change fields like `icon` or `keys`.
2. Update the template binding in `src/editor/node-graph/canvas/canvas-menu.ts` if new fields need rendering logic.

### Changing Menu Sizing Behavior
1. Modify the default size in `src/editor/node-graph/canvas/canvas-menu.ts` within the `size` signal initialization: `this.size.set({ width: 200, height: 0 });`.
2. If the sizing logic needs to depend on external state, modify the `place` computed property logic.

## Contracts & pitfalls
- The component relies on the parent element having a defined `clientWidth` and `clientHeight` for accurate positioning via the `ResizeObserver`.
- The `place` computed property assumes that if `area` is null, the raw input coordinates are acceptable for positioning.
- The component relies on the presence of a `parent` element to correctly observe the canvas area.
- The host element is configured to prevent default context menu behavior and stop propagation on pointer down events.

## Configuration
No configuration.
