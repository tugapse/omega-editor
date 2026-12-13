# GpuTimer (`src/editor/components/canvas/gpu-timer.ts`)

This class manages GPU timing measurements for rendering frames using WebGL2's disjoint timer query extension.

## Look here to
- Check if GPU timing is supported by the current browser context.
- Implement logic to start and stop timing a single GPU frame measurement.
- Understand how to retrieve and process completed GPU timing queries without blocking.
- Find the method to calculate the running average GPU time across collected frames.

## Not here
- The definition of the WebGL2RenderingContext (`gl`).
- The implementation details of WebGLQuery or the specific timer query constants.

## How it works
### Starting a GPU timing measurement
1. Call `begin()`: Checks if the extension is supported, if a query is already running, or if there are 4 or more pending queries.
2. If conditions pass, a new `WebGLQuery` is created via `this.gl.createQuery()`.
3. `this.gl.beginQuery(this.ext.TIME_ELAPSED_EXT, q)` starts the timer for the current frame.
4. `this.running` is set to the new query `q`.

### Ending a GPU timing measurement
1. Call `end()`: Checks if the extension is supported and if `this.running` is set.
2. `this.gl.endQuery(this.ext.TIME_ELAPSED_EXT)` signals the end of the query.
3. The finished query is pushed into `this.pending`, and `this.running` is set to `null`.

### Polling for completed queries
1. Call `poll()`: Checks if the extension is supported.
2. It iterates while `this.pending` is not empty.
3. For the first query `q` in `this.pending`, it checks `gl.QUERY_RESULT_AVAILABLE`. If not available, the loop breaks.
4. If available, `gl.getQueryParameter(q, gl.QUERY_RESULT)` retrieves the time in nanoseconds (`ns`).
5. If `disjoint` is false, the time is added to `this.total` (converted to ms) and `this.count` is incremented.
6. The query `q` is deleted via `gl.deleteQuery(q)` and removed from `this.pending`.

### Calculating the average GPU time
1. Call `takeAverage()`: Checks if `this.count` is greater than zero.
2. If so, the average is calculated as `this.total / this.count`.
3. `this.total` and `this.count` are reset to zero after calculation.

## Changing it
### Limiting the number of pending queries
1. Modify the condition in `GpuTimer.begin()`: Change `this.pending.length >= 4` to a different threshold to control how many frames can be queued before timing is skipped.

## Contracts & pitfalls
- The `poll()` method must be called once per frame to process completed queries; failure to do so will result in stale timing data.
- The `begin()` method will skip timing if `this.pending.length` reaches 4, limiting the measurement window.
- The calculation in `poll()` only updates `this.total` if `disjoint` is false; this behavior must be understood if timing behavior changes.
- `takeAverage()` resets the internal counters (`this.total` and `this.count`) after returning the value.

## Configuration
No configuration.
