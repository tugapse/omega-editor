# PaneResizer (`src/editor/shell/workspace/pane-resizer.ts`)

This component renders the draggable separator bar between panes in the workspace, managing the resizing logic and persisting the new pane sizes via `WorkspaceLayoutService`.

## Look here to
- How to change the logic for resetting a pane size on double-click?
- Where is the logic to determine if the resizer should be horizontal or vertical?
- How to modify the behavior when resizing is active (e.g., how `move` calculates the new size)?
- What happens when a resize operation ends (`end()` method)?

## Not here
- The definition of available pane IDs: see `../docking/workspace-layout.service.ts` for `PaneId`.
- The default size values used for resetting: see `../docking/workspace-layout.service.ts` for `DEFAULT_SIZES`.
- The core layout management logic: handled by `WorkspaceLayoutService`.

## How it works
### Resizing flow
1. The component initializes, injecting `ElementRef` and `WorkspaceLayoutService`.
2. On `pointerdown` (if button 0), `start()` is called: it captures the pointer, records the current position and pane size (`this.from`), and emits `resizing` as true.
3. On `pointermove`, `move()` is called: it calculates the distance moved from the starting point and calls `this.layout.resize()` on the associated pane, adjusting the size based on the `after` input.
4. On `pointerup` or `lostpointercapture`, `end()` is called: it clears the starting state (`this.from = null`) and calls `this.layout.save()` to persist the changes, emitting `resizing` as false.
5. On `dblclick`, `reset()` is called: it forces the pane size back to the value defined in `DEFAULT_SIZES` for that pane and calls `this.layout.save()`.

### Determining orientation
The `horizontal` computed property determines the orientation based on whether the associated `pane` input is equal to `'bottom'`. The `position()` private method uses this to decide whether to read `event.clientY` (for horizontal resizing) or `event.clientX` (for vertical resizing).

## Changing it
### Changing the double-click reset behavior
1. Modify the `reset()` method in `PaneResizer` to use a different default size source instead of `DEFAULT_SIZES[this.pane()]`.
2. Ensure `this.layout.save()` is called after the new size is applied to persist the change.

### Altering resize direction logic
1. Change the logic within the `move()` method to alter how `moved` is applied to `this.from.size`.
2. If changing the directionality, verify that the `after` input correctly dictates whether the movement increases or decreases the size relative to the pane's position.

## Contracts & pitfalls
- The component relies on `WorkspaceLayoutService` to correctly manage and persist sizes via `resize()` and `save()`.
- The `resizing` output must be consumed by other parts of the application to manage UI states (e.g., disabling other interactions).
- Double-clicking always forces the size to the value specified in `DEFAULT_SIZES` for that pane.
- The component only handles left-button (`event.button !== 0`) pointer events for resizing.

## Configuration
No configuration.
