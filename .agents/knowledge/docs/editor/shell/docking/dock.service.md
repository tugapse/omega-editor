# DockService (`editor/shell/docking/dock.service.ts`)

This service manages the state of windows docked within various zones of the editor workspace, controlling which window is currently visible in each zone.

## Look here to
- How to programmatically select a specific window within a dock zone.
- Where to find the list of all defined dock zones (`DOCK_ZONES`).
- How to react when the currently active window changes globally.
- How to determine which window is currently displayed in a specific dock zone.

## Not here
- The definition of a `WindowConfig` object: defined in `../window/window.interface`.
- The logic for window focusing/unfocusing: handled by `WindowService` ([editor/core/editor-host.service.md] and `WindowService`).
- The definition of the available dock zones: defined in `./dock-zones`.

## How it works
### Initialization and Active Window Tracking
1. The service subscribes to `this.windows.activeWindowId$`.
2. When an ID arrives, it checks if the ID is valid and if the window's `place` is not 'popout'.
3. If valid, it updates the `picked` signal for that window's zone.
4. If the host is in fullscreen, it calls `this.host.host.toggleFullscreen()`.

### Getting Windows in a Zone
1. `windowsIn(zone)` calculates the list of all windows placed in the specified `zone` by iterating over `this.open()` (derived from `WindowService.windows$`).
2. It groups windows based on their `w.place` property into the `byZone` computed signal.

### Determining Shown Window in a Zone
1. `shownIn(zone, hasPanel)` first retrieves all windows in the zone via `windowsIn(zone)`.
2. It checks if a window ID matching the current `picked[zone]` exists in the zone's windows.
3. If found, it returns that window's ID; otherwise, it returns `null` if the zone has a panel, or the ID of the first window in the zone if it does not have a panel.

### Selecting a Window in a Zone
1. `select(zone, id)` updates the `picked` signal for the given `zone` with the provided `id`.
2. If `id` is provided, it calls `this.windows.focus(id)` and returns.
3. If `id` is null, it updates `picked` to `undefined` for the zone and calls `this.windows.unfocus()` for all windows in that zone.

## Changing it
### Modifying the logic for when the active window changes the dock state
1. Modify the subscription logic within the `constructor` to change how `this.picked` is updated when `this.windows.activeWindowId$` emits.
2. If the logic needs to change how fullscreen is toggled, modify the conditional check involving `this.host.host?.isFullScreen` and the call to `this.host.host.toggleFullscreen()`.

### Changing how the default shown window is determined when no window is picked
1. Modify the `shownIn` method.
2. Adjust the fallback logic: `picked?.id ?? (hasPanel ? null : windows[0]?.id ?? null)` to change the condition under which the zone's own panel (`null`) or the first window's ID is shown.

## Contracts & pitfalls
- The `picked` signal relies on `WindowService.windows$` being available and emitting correctly to populate `this.open()`.
- The `select` method assumes that if `id` is provided, `this.windows.focus(id)` will succeed for the window ID.
- The `shownIn` method relies on `hasPanel` accurately reflecting whether the zone has a panel, as this dictates the `null` return value.
- The constructor logic explicitly ignores windows where `w.place === 'popout'`.

## Configuration
No configuration.
