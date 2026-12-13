# SceneLoadWatchdog (`src/editor/scene-load-watchdog.ts`)

This class implements a timeout mechanism to automatically trigger a callback if a scene load process does not complete within a specified duration.

## Look here to
- How do I enforce a time limit on a scene loading operation?
- Where can I configure the maximum allowed time for scene loading?
- How do I manually stop or reset the watchdog timer?
- What happens when the timeout is reached?

## Not here
- The actual scene loading logic or engine promises that are being monitored.
- The implementation details of the `onTimeout` callback itself.

## How it works
### Arming the Watchdog
1. The `arm()` method first calls `disarm()` to clear any existing timer.
2. It then sets a new timer using `setTimeout` configured with `this.timeoutMs`.
3. When the timer fires, it sets `this.timer` to `null` and executes `this.onTimeout()`.

### Disarming the Watchdog
1. The `disarm()` method checks if `this.timer` is not null.
2. If a timer exists, it calls `clearTimeout` on it, and then sets `this.timer` to `null`.

## Changing it
### Adjusting the Timeout Duration
1. Modify the `timeoutMs` value passed into the `SceneLoadWatchdog` constructor.
2. Ensure the calling code correctly passes the desired duration.

### Changing the Timeout Action
1. Modify the function passed as `onTimeout` in the `SceneLoadWatchdog` constructor.
2. This function dictates the action taken when the timeout is reached.

## Contracts & pitfalls
- The `onTimeout` callback must be designed to handle the state when the load has failed or timed out.
- If `arm()` is called multiple times without `disarm()` being called in between, only the last timer will be active due to the internal call to `disarm()`.
- The `armed` property reflects the state of the internal `setTimeout` handle.

## Configuration
No configuration.
