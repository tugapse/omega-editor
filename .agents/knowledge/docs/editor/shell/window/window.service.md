# WindowService (`src/editor/shell/window/window.service.ts`)

This service manages the state, lifecycle, and focus hierarchy (z-index) for all editor windows and floating panels within the application.

## Look here to
- How to open a new window instance and ensure it gets the highest z-index?
- What logic determines which window is currently active or focused?
- How to programmatically minimize a window or bring it back to the front?
- Where is the mechanism to close all windows matching a specific component type?
- How does the service handle the stacking order for floating panels versus full windows?
- What is the flow for bringing a specific window to the front (`focus`)?

## Not here
- The definition of `WindowConfig` or `DockZone`: see [editor/shell/window/window.interface.md](/editor/shell/window/window.interface.md) and [editor/shell/docking/dock-zones.md](/editor/shell/docking/dock-zones.md).
- The logic for determining the default placement of a window kind: see [editor/shell/docking/workspace-layout.service.md](/editor/shell/docking/workspace-layout.service.md).
- The generation of unique IDs: see [app/random-id.md](/app/random-id.md).

## How it works
### Opening a New Window
1. Call `open(config)`: A new `WindowConfig` is created, receiving a unique ID from `RandomId.create()` and the next highest `zIndex` from `zIndexCounter`.
2. The new window is appended to the list held by `windowsSubject`.
3. `activeWindowIdSubject` is updated to the new window's ID, focusing it immediately.

### Opening or Focusing an Existing Window
1. Call `openOnce(config)`: The service searches `windowsSubject.value` for a window matching `config.component`.
2. If found, `focus(open.id)` is called.
3. If not found, `open(config)` is called.

### Focusing a Window
1. Call `focus(id)`: The service checks if the ID is already active; if not, it maps over `windowsSubject.value` to update the target window: setting `isMinimized: false` and incrementing its `zIndex` via `zIndexCounter`.
2. `activeWindowIdSubject` is updated to `id`.

### Minimizing a Window
1. Call `minimize(id)`: The window matching `id` is updated in `windowsSubject` to set `isMinimized: true`.
2. If the minimized window was the active one, `activateTop()` is called to select a new active window.

### Closing a Window
1. Call `close(id)`: The window matching `id` is filtered out of `windowsSubject.value`.
2. If the closed window was active, or if no windows remain, `activateTop()` is called.

### Activating the Top Window
1. `activateTop()` filters `windowsSubject.value` to find windows that are not minimized and not placed in a dock (`!w.isMinimized && !w.place`).
2. It uses `reduce` to select the window with the highest `zIndex`.
3. `activeWindowIdSubject` is updated with the ID of the selected top window, or `null` if none qualify.

## Changing it
### Modifying Window Opening Logic
1. To change how the default `place` is determined for a new window, modify the logic inside `open()` where `config.place` is checked against `this.layout.placeOf(config.kind)`.
2. If the default placement needs to be overridden globally, update the logic within `this.layout.placeOf` in [editor/shell/docking/workspace-layout.service.md](/editor/shell/docking/workspace-layout.service.md).

### Changing Focus Behavior on Close
1. To change what happens when the last window closes, modify the final condition in `close(id)`: `if (this.activeWindowIdSubject.value === id || remainingWindows.length === 0) this.activateTop();`.
2. If you want a specific fallback instead of `activateTop()`, replace the call to `activateTop()` with logic that selects a different window or sets the active ID to `null`.

## Contracts & pitfalls
- The `zIndexCounter` is a global counter used for both windows and layers; ensure that operations that modify z-indices (like `focus` or `raiseLayer`) are correctly sequenced to maintain the intended visual hierarchy.
- `focus()` relies on `zIndexCounter` being incremented to ensure the focused window is visually on top of all others.
- `minimize(id)` correctly triggers `activateTop()` only if the minimized window was the currently active one.
- `close(id)` relies on `activateTop()` to correctly determine the next focus target when a window is removed.
- `layerZ` tracks floating panels separately from `windowsSubject`, and `removeLayer` must explicitly reset `activeWindowIdSubject` to `null` if the removed layer was active.

## Configuration
No configuration.
