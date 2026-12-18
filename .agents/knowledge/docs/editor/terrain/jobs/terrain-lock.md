# TerrainLock (`src/editor/terrain/jobs/terrain-lock.ts`)

This file provides a static mechanism to track which `TerrainBehaviour` instances are currently being modified by a `FrameJob`, preventing concurrent modifications.

## Look here to
- How do I check if a specific `TerrainBehaviour` is currently locked by a job?
- Where do I ensure only one job modifies a terrain at a time?
- How do I wrap a job execution to automatically release a terrain lock?

## Not here
- The definition or implementation of `TerrainBehaviour` itself (it is imported from `omega-game-engine`).
- The definition or implementation of `FrameJob` (it is imported from `./frame-job`).

## How it works
### Checking if terrain is busy
1. Call `TerrainLock.isBusy(terrain)` to check if the provided `terrain` object is present in the static `busy` WeakSet.

### Holding and releasing a terrain lock
1. Call `TerrainLock.hold(terrain, job)`:
    a. The `terrain` is added to the static `busy` WeakSet.
    b. The function awaits `job.done`.
    c. In the `finally` block, the `terrain` is removed from the static `busy` WeakSet, ensuring release even if `job.done` rejects.
2. The function returns the boolean result of `job.done`.

## Changing it
### Modifying the lock tracking mechanism
1. Change the internal storage mechanism from `WeakSet<TerrainBehaviour>` to another structure if memory or specific tracking requirements change.
2. Update the logic within `isBusy` to reflect the new storage access pattern.
3. Update `hold` to use the new storage methods for adding and deleting the `terrain`.

## Contracts & pitfalls
- The `TerrainLock.busy` WeakSet relies on object identity for tracking terrains.
- `TerrainLock.hold` guarantees that the terrain is released via the `finally` block, even if `job.done` throws an error.
- `isBusy` requires a non-null `TerrainBehaviour` instance to return true.

## Configuration
No configuration.
