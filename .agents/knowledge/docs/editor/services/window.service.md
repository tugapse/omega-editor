# WindowService (`src/editor/services/window.service.ts`)

This service manages the state, lifecycle, and stacking order (z-index) of editor windows and floating panels.

## Look here to
- how to programmatically open a window based on a component type
- what controls the active window ID and its focus state
- how to bring a specific window to the front (focusing)
- how to manage the stacking order for non-window floating panels (layers)
- how to close a window and automatically focus the next highest-ranked window

## Not here
- the definition of a window configuration structure ([editor/interfaces/window.md]).
- the mechanism for generating unique IDs ([app/random-id.md]).
- the main application bootstrap process ([main.md]).

## How it works
### Opening a new window
1. Call `open(config)` with window configuration (excluding ID/zIndex).
2. A new `WindowConfig` is created, receiving a unique ID via `randomId()` and the next available `zIndex` from `zIndexCounter`.
3. The new window is appended to the list managed by `windowsSubject`.
4. The `activeWindowIdSubject` is updated to the new window's ID.

### Opening or focusing a window
1. Call `openOnce(config)` with desired component configuration.
2. Check if a window matching `config.component` exists in `windowsSubject.value`.
3. If found, call `focus(open.id)`.
4. If not found, call `open(config)`.

### Focusing a window
1. Call `focus(id)` with the target window ID.
2. If the ID is already active, exit immediately.
3. The window matching `id` is mapped in `windowsSubject.value` to receive a new, incremented `zIndex` from `zIndexCounter`.
4. `windowsSubject` is updated with the new z-indexed list.
5. `activeWindowIdSubject` is set to `id`.

### Closing a window
1. Call `close(id)` with the window ID to remove.
2. The window is filtered out of `windowsSubject.value` to create `remainingWindows`.
3. If the closed window was the active one, and windows remain:
    a. The `remainingWindows` are reduced to find the one with the highest `zIndex`.
    b. `activeWindowIdSubject` is set to the ID of that top window.
4. If no windows remain, `activeWindowIdSubject` is set to `null`.

### Raising a floating layer
1. Call `raiseLayer(layerId)` with the layer identifier.
2. If the layer is already active, exit immediately.
3. The `layerZ` map is updated with the layer ID and the next `zIndexCounter` value.
4. `activeWindowIdSubject` is set to `layerId`.

## Changing it
### Modifying window opening logic
1. Modify `open(config)` to change how `zIndex` is assigned (e.g., use a different starting value or calculation).
2. Ensure any consuming code that relies on the initial `zIndex` behavior is updated.

### Changing focus behavior on close
1. Modify the logic within `close(id)` that determines the `topWindow` when the active window is closed.
2. Update any tests or client code that assumes a specific window ordering after a close event.

## Contracts & pitfalls
- The `zIndexCounter` is a global state for both windows and layers; concurrent calls to `open`, `focus`, or `raiseLayer` without external synchronization will lead to incorrect stacking order.
- `activeWindowIdSubject` can hold a string ID or `null`; logic relying on this must handle `null` correctly, especially after `close()` is called on the last window.
- `openOnce` relies on `windowsSubject.value.find()` which reads the current state; if state changes between the find and the subsequent call to `open`, the behavior might be unexpected.
- `raiseLayer` incorrectly uses `activeWindowIdSubject` to track layer focus; it should ideally track layers separately if layers and windows are meant to be mutually exclusive focus targets.

## Configuration
No configuration.
