# DockDragService (`editor/shell/docking/dock-drag.service.ts`)

This service manages the logic for dragging windows or tabs over workspace guides, calculating potential drop zones, and executing the docking action upon release.

## Look here to
- How to update the workspace dimensions used for calculating drag zones?
- Where to set the current mouse position during a drag operation?
- How to trigger the docking of a window when a drag operation ends?
- What determines the visual guide zones shown during a drag?

## Not here
- The definition of the workspace areas: provided by `DockAreas` and managed via `measure`.
- The actual window docking implementation: handled by `WindowService.dock`.
- The visual representation of the guides: derived from `DockGuides` using the service's state.

## How it works
### Updating Drag State
1. Call `move(x, y)`: If `this.areas()` is null, it attempts to set the areas using `this.measure?.()`. Then, `this.pointer` is updated to `{ x, y }`.
### Dropping a Window
1. Call `drop(id, x, y)`: First, `move(x, y)` is called to update the pointer and potentially the areas.
2. The current zone is determined using `this.over()`.
3. `this.cancel()` is called to clear the areas state.
4. If `zone` is truthy, `this.windows.dock(id, zone)` is called, and `true` is returned.

## Changing it
### Modifying the initial area measurement
1. Update the `measure` function provided to `DockDragService` to correctly reflect the workspace boundaries.
2. Ensure the caller invokes `move(x, y)` after the measurement is available.

## Contracts & pitfalls
- The `measure` function must return a valid `DockAreas` object when the workspace is visible and ready.
- The `drop` method relies on `this.over()` correctly identifying a zone based on the final `(x, y)` coordinates.
- Calling `cancel()` immediately after `drop` ensures the drag state is reset, even if docking fails.

## Configuration
No configuration.
