# FrameStatsService (`src/editor/viewport/engine-stats/frame-stats.service.ts`)

This service manages and exposes frame timing data for the viewport, allowing external systems to graph frame durations and retrieve recent performance metrics.

## Look here to
- How to record a single frame's duration and timestamp using `push`.
- Where to find the canvas's latest averaged engine statistics via the `latest` signal.
- How to query the frame times for a specific look-back duration using `recent`.
- How to adjust the maximum capacity of the frame time ring.

## Not here
- The definition of `EngineStats`: this is imported from [editor/viewport/canvas/canvas.md](/editor/viewport/canvas/canvas.md).
- The mechanism by which the canvas pushes data: this service receives data pushed from the canvas.

## How it works
### Recording a Frame
1. The `push(ms, now)` method is called, receiving the frame duration (`ms`) and an optional timestamp (`now`).
2. The `ms` value is stored in `this.ring` at the current `this.head` index.
3. The timestamp (`now`) is stored in `this.stamps` at the same index.
4. `this.head` is advanced circularly: `(this.head + 1) % this.capacity`.
5. `this.count` is incremented, capped at `this.capacity`.

### Retrieving Recent Frames
1. The `recent(seconds, now)` method iterates backward from `this.count` down to 1.
2. For each iteration, the corresponding index `k` is calculated based on the circular buffer logic: `(this.head - i + this.capacity) % this.capacity`.
3. The age of the frame is calculated: `(now - this.stamps[k]) / 1000`.
4. If the calculated `age` is less than or equal to the requested `seconds`, the pair `[age, this.ring[k]]` is added to the output array.

## Changing it
### Increasing the frame history length
1. Modify the `capacity` property in `FrameStatsService` to increase the buffer size.
2. Update the initialization of `this.ring` and `this.stamps` to match the new capacity.

## Contracts & pitfalls
- The `push` method assumes the caller is outside of Angular's zone, as it operates on raw performance data.
- The `recent` method returns frames ordered oldest first within the time window, and the age is in seconds.
- The `capacity` is set to 600, which corresponds to approximately 10 seconds at 60 FPS.

## Configuration
No configuration.
