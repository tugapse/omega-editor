# SceneLoadWatchdog.spec.ts (editor/scene-load-watchdog.spec.ts)

This file contains unit tests for the `SceneLoadWatchdog` class, verifying its timing and state management behavior.

## Look here to
- verify the timing mechanism of `SceneLoadWatchdog` when it is armed
- test the behavior of `SceneLoadWatchdog` when it is explicitly disarmed
- confirm that re-arming `SceneLoadWatchdog` resets its internal timer
- check the contract that the callback fires only after the specified duration

## Not here
- The implementation details of `SceneLoadWatchdog` itself (see [editor/scene-load-watchdog.md](/editor/scene-load-watchdog.md)).
- How the `SceneLoadWatchdog` is used in the main application logic.

## How it works
### Testing time expiration
1. Instantiate `SceneLoadWatchdog` with a duration and a callback.
2. Call `dog.arm()`.
3. Advance time using `tick(999)` and assert the callback has not fired.
4. Advance time using `tick(1)` and assert the callback has fired once, and `dog.armed` is false.

### Testing disarm functionality
1. Instantiate `SceneLoadWatchdog`.
2. Call `dog.arm()`.
3. Call `dog.disarm()`.
4. Advance time using `tick(2000)` and assert the callback has not fired.

### Testing re-arming behavior
1. Instantiate `SceneLoadWatchdog`.
2. Call `dog.arm()`.
3. Advance time using `tick(600)`.
4. Call `dog.arm()` again.
5. Advance time using `tick(600)` and assert the callback has not fired.
6. Advance time using `tick(400)` and assert the callback has fired once.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The tests rely on the Angular testing utilities (`fakeAsync`, `tick`) to simulate time progression accurately.
- The `SceneLoadWatchdog` must correctly transition its `armed` state upon callback firing or explicit disarming.

## Configuration
No configuration.
