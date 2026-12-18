# WindowService (`src/editor/shell/window/window.service.ts`)

This service manages the state, lifecycle, and stacking order (z-index) of all editor windows and floating panels within the application shell.

## Look here to
- How to open a new window and ensure it receives the highest z-index.
- How to focus an existing window or open it if it doesn't exist (`openOnce`).
- How to bring a specific window to the front (`focus`) or raise a floating panel (`raiseLayer`).
- How to close all windows or close windows matching a specific component type (`closeByComponent`).
- What happens to the active window ID when the currently active window is closed (`close`).

## Not here
- The definition of a window configuration object: see [editor/shell/window/window.interface.md](/editor/shell/window/window.interface.md).
- The implementation of unique ID generation: see [app/random-id.md](/app/random-id.md).
- The component logic for a specific window: see [editor/shell/window/window.md](/editor/shell/window/window.md).

## How it works
### Opening a new window
1. Call `open(config)`: A new `WindowConfig` is created, assigned a unique ID via `RandomId.create()`, and receives the next available `zIndexCounter` value.
2. The new window is appended to `windowsSubject.value`.
3. `activeWindowIdSubject` is set to the new window's ID, focusing it immediately.

### Opening or focusing an existing window
1. Call `openOnce(config)`: The service checks `windowsSubject.value` for a window matching `config.component`.
2. If found, `focus(open.id)` is called.
3. If not found, `open(config)` is called.

### Focusing a window
1. Call `focus(id)`: The service checks if the ID is already active; if so, it exits.
2. The service maps over `windowsSubject.value`, updating the target window's `zIndex` to the next highest value from `zIndexCounter`.
3. `windowsSubject` is updated with the new z-index, and `activeWindowIdSubject` is set to `id`.

### Closing a window
1. Call `close(id)`: The window is filtered out of `windowsSubject.value`.
2. If the closed window was active, the service checks `remainingWindows.length`.
3. If windows remain, the window with the highest `zIndex` among the remaining set is selected, and its ID is set to `activeWindowIdSubject`.
4. If no windows remain, `activeWindowIdSubject` is set to `null`.

### Raising a floating layer
1. Call `raiseLayer(layerId)`: The service checks if the layer is already active; if so, it exits.
2. The `layerZ` map is updated with the `layerId` and the next value from `zIndexCounter`.
3. `activeWindowIdSubject` is set to `layerId`.

## Changing it
### Modifying the default z-index starting point
1. Locate `zIndexCounter` initialization in `WindowService`.
2. Change the initial value of `zIndexCounter` from `100` to the desired starting index.

### Changing the logic for focusing after closing
1. Modify the `close(id)` method.
2. Adjust the logic within the `if (this.activeWindowIdSubject.value === id && remainingWindows.length > 0)` block to change how `topWindow` is selected (e.g., prioritizing by creation order instead of zIndex).

## Contracts & pitfalls
- The `zIndexCounter` is a shared, mutable state that dictates stacking order for both windows and layers; concurrent modification without external synchronization is not handled.
- `focus(id)` relies on `RandomId.create()` producing unique IDs across all calls to maintain correct state tracking.
- When calling `close(id)`, if the active window is closed, the system defaults to focusing the window with the highest existing `zIndex`.
- `raiseLayer` assumes that if a layer ID is passed, it is valid for the application context; failure to track layer removal correctly can lead to stale active IDs.

## Configuration
No configuration.
