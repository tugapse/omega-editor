# SnapKey (`editor/viewport/gizmos/drag/snap-key.ts`)

This file manages a global state indicating whether the Ctrl or Meta key is currently held down, primarily to detect snapping behavior during viewport operations.

## Look here to
- How to check if the Ctrl or Cmd key is currently held across the application?
- Where is the global listener for keyboard state managed for viewport gizmos?
- How to ensure the key state is correctly reset when the window loses focus?

## Not here
- The specific logic for viewport gizmo interaction or dragging: this class only reports the key state.

## How it works
### Checking Key State
1. Accessing `SnapKey.held` triggers `SnapKey.listen()` if not already listening.
2. `SnapKey.listen()` sets `SnapKey.listening = true` and attaches event listeners for 'keydown', 'keyup', 'pointerdown', and 'pointermove' to the `window` with capture and passive flags set.
3. The attached listener updates `SnapKey.down` based on `ctrlKey || metaKey` from the event.
4. A separate listener for the 'blur' event on `window` ensures `SnapKey.down` is set to `false`.

## Changing it
### Modifying event types listened to
1. Change the array `['keydown', 'keyup', 'pointerdown', 'pointermove']` within `SnapKey.listen()` to include or exclude specific events.
2. If changing event types, verify that the `note` function correctly handles the `KeyState` structure for the new events.

## Contracts & pitfalls
- The class relies on attaching listeners to the global `window` object, which is a side effect that must be managed globally.
- `SnapKey.down` is only guaranteed to be `false` immediately after a `window` 'blur' event fires.
- The event listener uses `{ capture: true, passive: true }`; changing these flags will alter how the events are processed by the browser.

## Configuration
No configuration.
