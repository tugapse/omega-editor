# SceneLoadWatchdogSpec (`editor/core/scene-load-watchdog.spec.ts`)

This file contains unit tests for the `SceneLoadWatchdog` class, verifying its timeout, disarming, and re-arming logic using Angular's fakeAsync environment.

## Look here to
- verify that the `SceneLoadWatchdog` callback fires exactly once after the set timeout
- test the behavior of `SceneLoadWatchdog` when `disarm()` is called before timeout
- confirm that `SceneLoadWatchdog` resets its internal timer when `arm()` is called after partial timing
- understand how `fakeAsync` and `tick()` are used to control time in tests involving `SceneLoadWatchdog`

## Not here
- implementation details of `SceneLoadWatchdog` itself (see `./scene-load-watchdog.ts` for class definition)
- the actual logic of the callback function passed to the watchdog

## How it works
### Testing callback firing after timeout
1. Instantiate `SceneLoadWatchdog` with a timeout and a callback.
2. Call `dog.arm()`.
3. Call `tick(999)`: Assert callback count is 0.
4. Call `tick(1)`: Assert callback count is 1 and `dog.armed` is false.

### Testing callback suppression when disarmed
1. Instantiate `SceneLoadWatchdog` with a timeout and a callback.
2. Call `dog.arm()`.
3. Call `dog.disarm()`.
4. Call `tick(2000)`: Assert callback count is 0.

### Testing timer reset on re-arm
1. Instantiate `SceneLoadWatchdog` with a timeout and a callback.
2. Call `dog.arm()`.
3. Call `tick(600)`.
4. Call `dog.arm()` (re-arm).
5. Call `tick(600)`: Assert callback count is 0.
6. Call `tick(400)`: Assert callback count is 1.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The tests rely on the `SceneLoadWatchdog` correctly implementing the `armed` property to reflect its state after timeout/disarm.
- The test suite assumes the timeout mechanism is accurately controlled by `tick()` within the `fakeAsync` context.

## Configuration
No configuration.
