# InputCapture (`src/editor/project/input-settings/input-capture.ts`)

This file manages the capture of user input (keyboard, mouse, controller) within a specific browser view, providing a single binding event when an input is detected.

## Look here to
- How to configure `InputCapture` to only listen for keyboard events.
- Where to find the logic that determines if a mouse press is valid within a specific element.
- How to initiate input capture and ensure it terminates correctly.
- How to check if controller input is being monitored.

## Not here
- The definition of `InputBinding` or `CanonicalButtonName` (see `runtime/input-settings.md`).
- The specific list of controller buttons (`CONTROLLER_BUTTONS` in `src/runtime/input-settings.ts`).
- The implementation details of `omega-game-engine` utilities like `readCanonicalButton`.

## How it works
### Keyboard Input Flow
1. The `InputCapture` constructor sets up a `keydown` listener on the provided `view`.
2. The `key` method intercepts the event, prevents default actions, and stops propagation.
3. If `kinds.keyboard` is true and the key is not 'Escape' or in `UNKNOWN`, the capture ends by calling `this.end()` with a keyboard binding.

### Mouse Input Flow
1. The `InputCapture` constructor sets up a `pointerdown` listener on the provided `view`.
2. The `pointer` method checks if the event target is contained within the specified `kinds.mouse` element.
3. If contained, it sets up listeners on the mouse element to swallow subsequent pointer events (`mousedown`, `mouseup`, etc.).
4. The capture ends by calling `this.end()` with a mouse binding.

### Controller Input Flow
1. If `kinds.controller` is true, the constructor calls `this.watch(InputCapture.held())`.
2. `this.watch` schedules a frame using `requestAnimationFrame`.
3. Inside the frame callback, `Input.controllers.update()` is called, and `InputCapture.held()` retrieves all currently held controller buttons.
4. If any button is held that was not in the initial `before` set, the capture ends by calling `this.end()` with a controller binding.
5. If no new button is pressed, `this.watch` recursively calls itself to wait for the next frame.

## Changing it
### Modifying Keyboard Event Filtering
1. Modify the `key` method in `InputCapture` to change the conditions under which `this.end()` is called (e.g., changing the check for `event.repeat` or `UNKNOWN.has(event.key)`).
2. Ensure that if the filtering logic changes, the expected input behavior documented in the calling context is updated.

### Changing Mouse Capture Area
1. Update the `kinds` object passed to the `InputCapture` constructor to point to a different `HTMLElement` for `kinds.mouse`.
2. Verify that the `pointer` method correctly uses the new element for containment checks.

## Contracts & pitfalls
- The `InputCapture` instance must be explicitly cancelled via `cancel()` or its internal `AbortController` must be allowed to complete its lifecycle to ensure listeners are removed and `done` is called.
- The `pointer` method relies on setting up temporary listeners on the `mouse` element; ensure the `setTimeout` logic for aborting these listeners is robust against rapid input sequences.
- The controller watching relies on `Input.controllers.update()` being called correctly by the engine before `this.watch` runs.
- The `end` method checks `this.off.signal.aborted` to prevent duplicate calls to `this.done()`.

## Configuration
No configuration.
