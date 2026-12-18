# AssetContextMenuComponent (`editor/assets/explorer/components/asset-context-menu/asset-context-menu.ts`)

This component renders a customizable context menu anchored at specific screen coordinates, automatically handling boundary clipping and closing upon external clicks or Escape key presses.

## Look here to
- How to adjust the boundary clipping logic for the context menu position (`ngAfterViewInit`).
- Where to modify the structure or behavior of available menu items (`MenuAction` interface).
- How to trigger the menu closing when the user clicks outside the component area (`onOutside`).
- How to handle the selection of a specific menu action (`pick` method).

## Not here
- The definition of the `MenuAction` interface structure itself (it is defined within this file).
- The implementation of the HTML template or styling (found in `./asset-context-menu.html` and `./asset-context-menu.scss`).

## How it works
### Initializing Position and Bounds
1. The component initializes by calling `ngAfterViewInit`.
2. Inside `ngAfterViewInit`, the component calculates the menu's required width and height.
3. It determines the maximum allowed X and Y coordinates based on the parent container's bounds or `window.innerWidth`/`window.innerHeight`.
4. The final position (`this.pos`) is set by clamping the input `x` and `y` values within these calculated maximums (with a minimum offset of 4).
5. The `subLeft` signal is set based on whether the menu's width would overflow the parent container's width when shifted by twice its width.

### Handling External Dismissal
1. The `onOutside` host listener captures `document:mousedown` events.
2. If the event target is not contained within the component's native element, the `closed` output is emitted.

### Handling Escape Dismissal
1. The `onEscape` host listener captures `document:keydown.escape` events.
2. Upon detection, the `closed` output is emitted.

### Handling Action Selection
1. The `pick` method is called when an action is selected.
2. It stops event propagation to prevent other handlers from firing.
3. It checks if the `action` is disabled or if it has children; if so, it returns early.
4. If valid, the action's `id` is emitted via the `picked` output.

## Changing it
### Modifying Menu Item Behavior
1. Update the `MenuAction` interface definition if new properties are required for menu items.
2. If a new action type is needed, ensure the calling code provides a `MenuAction` array conforming to the structure.
3. If a new action requires logic beyond simple ID emission, the component logic must be updated to handle the specific action type (currently, only ID emission is supported in `pick`).

### Changing Boundary Calculation Logic
1. Modify the calculation within `ngAfterViewInit` to change how `maxX` or `maxY` are determined (e.g., using a different reference element than `this.el.nativeElement.offsetParent`).
2. Adjust the minimum offset values (currently 4) used in `Math.max(4, ...)` calls.

## Contracts & pitfalls
- The component relies on `x` and `y` inputs being valid coordinates relative to the desired placement.
- The `pick` method explicitly ignores actions marked as `disabled` or actions that contain `children`.
- The position calculation in `ngAfterViewInit` assumes the parent element (`this.el.nativeElement.offsetParent`) provides a reliable bounding box; if it is null, it falls back to `window.innerWidth`/`window.innerHeight`.
- The `closed` output is emitted on *any* click outside or Escape key press, regardless of where the menu was opened.

## Configuration
No configuration.
