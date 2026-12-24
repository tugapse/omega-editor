# DockTabs (`src/editor/shell/docking/dock-tabs.ts`)

This component manages the visual representation and interaction logic for tabs within a docking zone, handling drag-and-drop behavior between docked and floating states.

## Look here to
- How to change the threshold distance (`DRAG_START`) required to initiate a drag action.
- Where to find the logic for determining if the dock is currently shown based on the zone and panel.
- How to implement custom behavior when a tab is dropped outside of any docking area.
- Where to find the mechanism to close a window using the middle mouse button (`auxClick`).

## Not here
- The definition of a `DockPanel` structure: defined locally in this file.
- The implementation details of drag movement: handled by `DockDragService` ([./dock-drag.service.md](/editor/shell/docking/dock-drag.service.md)).
- The service responsible for window state management: `WindowService` ([./window/window.service.md](/editor/shell/docking/window.service.md)).
- The logic for retrieving help pages: relies on `helpPageOf` from [editor/help/help-topics.md](/editor/help/help-topics.md).

## How it works
### Handling a Mouse Press
1. A mouse press on a tab is detected in `press(event, win)`.
2. If the button is not the left button (0), the function returns immediately.
3. `event.preventDefault()` is called to stop default browser behavior.
4. `this.dock.select(this.zone(), win.id)` is called to select the window within the zone.
5. `this.followDrag(win.id, event.clientX, event.clientY)` is called to initiate drag tracking.

### Dragging and Dropping a Tab
1. `followDrag` sets up listeners for `mousemove`, `mouseup`, and `keydown`.
2. The `move` listener checks if the distance moved exceeds `DRAG_START`; if so, `dragging` becomes true, and `this.drag.move()` is called.
3. The `up` listener is triggered on mouse release.
4. If `dragging` is false or if `this.drag.drop()` returns true (meaning a drop occurred in a valid zone), the function returns.
5. If no drop occurred, it checks if the release point is over an `editor-dock-tabs` element; if not, `this.windows.float(id, { x: e.clientX - 60, y: e.clientY - 12 })` is called to float the window.
6. The `stopDrag` cleanup function is called, which removes all listeners and queues a microtask to call `this.drag.cancel()`.

### Window Closing via Middle Click
1. The `auxClick(event, win)` method checks if `event.button === 1` (middle button).
2. If true, `this.contents.close(win.id)` is called to close the window.

## Changing it
### Adjusting Drag Initiation Sensitivity
1. Modify the constant `DRAG_START` at the top of the file to change the pixel distance required to start dragging.

### Changing Floating Window Offset
1. In `followDrag`, modify the coordinates passed to `this.windows.float()` when a drag is canceled outside the dock tabs.

## Contracts & pitfalls
- The component relies on `DockService` to correctly determine if the dock is shown via `this.dock.shownIn(this.zone(), !!this.panel())`.
- The `followDrag` logic assumes that if `this.drag.drop()` fails, the window should be floated using a fixed offset (`x: e.clientX - 60, y: e.clientY - 12`).
- The `ngOnDestroy` hook correctly calls `this.stopDrag?.()` to prevent memory leaks from event listeners.

## Configuration
No configuration.
