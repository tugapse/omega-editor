# SceneLoadWatchdog (`editor/core/scene-load-watchdog.ts`)

This class manages a timeout mechanism to prevent scene loading processes from hanging indefinitely by invoking a callback if the specified time elapses.

## Look here to
- How do I enforce a maximum time limit on a scene load operation?
- Where do I set the default timeout duration for scene loading?
- How can I programmatically cancel a running scene load timeout?
- What is the contract for the `onTimeout` callback?

## Not here
- The actual scene loading logic or engine promises that this watchdog monitors.
- Configuration for the timeout duration; this is set at instantiation.

## How it works
### Arming the Watchdog
1. `arm()` is called, which first executes `disarm()` to clear any existing timer.
2. A new timer is set using `setTimeout` with the duration specified by `timeoutMs`.
3. When the timer fires, the internal `timer` is set to `null`, and the provided `onTimeout` callback is executed.

### Disarming the Watchdog
1. `disarm()` is called.
2. If `this.timer` is not `null`, `clearTimeout` is called on the timer ID.
3. `this.timer` is explicitly set to `null`.

## Changing it
### Adjusting the Timeout Duration
1. Modify the `timeoutMs` value passed to the `SceneLoadWatchdog` constructor.
2. Ensure all calling code correctly passes the desired millisecond value.

### Changing the Timeout Behavior
1. Modify the logic within the `setTimeout` callback inside `arm()` to change what happens when the timeout is reached (e.g., instead of calling `onTimeout()`, trigger a different state change).
2. Update the `onTimeout` callback provided during instantiation to reflect the new required behavior.

## Contracts & pitfalls
- The `onTimeout` callback must be designed to handle the timeout event without causing infinite loops or side effects that would re-arm the watchdog unexpectedly.
- The `armed` getter accurately reflects the state based on whether `this.timer` is non-null; external state management must respect this.
- If `arm()` is called while a timer is running, the previous timer is immediately cleared via `disarm()`.

## Configuration
No configuration.
