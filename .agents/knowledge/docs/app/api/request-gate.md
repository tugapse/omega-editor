# RequestGate (`src/app/api/request-gate.ts`)

This file implements a concurrency control mechanism, `RequestGate`, that limits the number of concurrently running tasks and controls the rate at which tasks can start over a one-second window.

## Look here to
- How to configure the maximum number of concurrent tasks (`limit`)?
- Where is the logic for enforcing the `perSecond` start rate?
- How to mock the time source for testing the gate's behavior?
- How to safely remove a waiting task using `drop`?

## Not here
- The definition of the actual tasks being run (these are passed in as callbacks).
- The specific database connection limits (this class enforces a general limit based on assumptions about the host API).

## How it works
### Entering the Gate
1. A task calls `enter(start: () => void)`, adding its `start` callback to `this.waiting`.
2. `this.pump()` is called, which checks if the gate can proceed.
3. If `this.active < this.limit`, the gate checks the rate limit: it filters `this.starts` to only include timestamps within the last 1000ms.
4. If the number of recent starts (`this.starts.length`) meets or exceeds `this.perSecond`, `this.wakeAt()` is called to schedule a future check.
5. Otherwise, the next task is shifted from `this.waiting`, `this.active` is incremented, the current time is recorded in `this.starts`, and the task's `next()` function is executed.

### Rate Limiting Wait
1. If the rate limit is hit during `this.pump()`, `this.wakeAt(ms)` is called, where `ms` is calculated to be the time until the oldest recorded start time falls outside the 1000ms window.
2. `this.wakeAt` sets `this.wakeUp = true` and schedules a call to `this.pump()` via `this.clock.later()` after `ms`.
3. When the scheduled time arrives, `this.wakeUp` is reset, and `this.pump()` runs again to attempt starting waiting tasks.

## Changing it
### Adjusting the concurrency limit
1. Modify the `limit` parameter during `RequestGate` instantiation.
2. Ensure any calling code that relies on the previous limit is updated.

### Changing the rate limiting window
1. Modify the `1000` constant inside `this.starts.filter((t) => now - t < 1000)` within `this.pump()`.
2. Update the corresponding logic in `this.wakeAt` if the time window change affects the calculation of `ms`.

## Contracts & pitfalls
- The `start` callback passed to `enter` must execute the logic that requires resource access; the gate itself only manages when it runs.
- The `leave()` method must be called exactly once for every successful execution initiated by `enter()` to prevent deadlock or resource exhaustion.
- If `drop()` is called on a task that is not currently in `this.waiting`, no action occurs.
- The `GateClock` implementation must correctly handle time progression, especially in tests, to avoid infinite waiting loops.

## Configuration
No configuration.
