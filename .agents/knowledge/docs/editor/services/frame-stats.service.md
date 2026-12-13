# FrameStatsService (`src/editor/services/frame-stats.service.ts`)

This service manages and exposes frame timing statistics, storing frame durations and timestamps in a ring buffer for performance monitoring.

## Look here to
- How to record the time between consecutive drawn frames for performance graphing.
- Where to retrieve the average frame statistics updated once per second.
- How to get the history of frame times for the last N seconds.
- What the maximum capacity of the frame time ring buffer is.

## Not here
- The definition of `EngineStats` used for storing latest averages ([editor/components/canvas/canvas.md](/editor/components/canvas/canvas.md)).
- The mechanism by which the canvas pushes frame times into this service.

## How it works
### Pushing a frame time
1. Call `push(ms, now)` with the duration `ms` and current time `now`.
2. The duration `ms` is stored in `this.ring` at the current `this.head` index.
3. The timestamp `now` is stored in `this.stamps` at the same index.
4. `this.head` is advanced circularly using modulo arithmetic (`(this.head + 1) % this.capacity`).
5. `this.count` is incremented, capped at `this.capacity`.

### Retrieving recent frame statistics
1. Call `recent(seconds, now)` specifying the time window in seconds.
2. The function iterates backward from `this.count` down to 1.
3. For each frame, it calculates the index `k` relative to the current `this.head`.
4. It calculates the `age` of the frame by comparing `now` with the stored timestamp `this.stamps[k]`.
5. If `age` is less than or equal to the requested `seconds`, the pair `[age, this.ring[k]]` is added to the output array.

## Changing it
### Adjusting the frame history window
1. Modify the `capacity` property in `FrameStatsService` to change the maximum number of frames stored.
2. If changing capacity affects memory usage or expected performance, review usage patterns in components that call `recent()`.

## Contracts & pitfalls
- The `push` method must be called outside of Angular's zone to ensure accurate timing measurements.
- The `recent` method assumes that the timestamps stored in `this.stamps` are monotonically increasing relative to the call to `recent()`.
- The `latest` signal is updated by an external process (the canvas) on a fixed schedule (once per second).

## Configuration
No configuration.
