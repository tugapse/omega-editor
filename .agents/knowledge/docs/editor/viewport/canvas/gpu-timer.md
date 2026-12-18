# GpuTimer (`src/editor/viewport/canvas/gpu-timer.ts`)

This class manages GPU timing measurements for rendering frames using WebGL2's `EXT_disjoint_timer_query_webgl2` extension, allowing asynchronous result retrieval.

## Look here to
- Check if GPU timer extension support is available for the WebGL2 context.
- Implement logic to start timing a new frame's GPU work.
- Determine how to asynchronously retrieve completed GPU timing results without blocking.
- Modify the maximum number of pending queries before timing is skipped.
- Change how the raw query result (nanoseconds) is converted to milliseconds for averaging.

## Not here
- The primary rendering loop or context initialization: handled elsewhere.
- The overall application entry point: see [main.md](/main.md).

## How it works
### Starting a Frame Timing
1. `begin()` is called: Checks for extension support, ensures no other query is running (`this.running`), and verifies that the pending queue is not full (less than 4).
2. If checks pass, a new `WebGLQuery` is created via `this.gl.createQuery()`.
3. `this.gl.beginQuery(this.ext.TIME_ELAPSED_EXT, q)` starts the timing measurement on the GPU.
4. `this.running` is set to the new query `q`.

### Ending a Frame Timing
1. `end()` is called: Checks for extension support and ensures a query is currently running (`this.running`).
2. `this.gl.endQuery(this.ext.TIME_ELAPSED_EXT)` signals the end of the measurement on the GPU.
3. The running query is moved from `this.running` to the `this.pending` array.
4. `this.running` is reset to `null`.

### Polling for Results
1. `poll()` is called: Checks for extension support.
2. It enters a `while` loop that continues as long as there are pending queries and the first query in the queue is available (`gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)`).
3. If available, the result in nanoseconds (`ns`) is retrieved using `gl.getQueryParameter(q, gl.QUERY_RESULT)`.
4. If `disjoint` is false, the result is accumulated into `this.total` (converted from ns to ms) and `this.count` is incremented.
5. The query is deleted (`gl.deleteQuery(q)`), and it is removed from the front of the `this.pending` array.

### Calculating Average
1. `takeAverage()` is called: Checks if `this.count` is greater than zero.
2. If samples exist, the average is calculated (`this.total / this.count`).
3. `this.total` and `this.count` are reset to zero, and the average is returned.

## Changing it
### Limiting Pending Queries
1. Modify the condition in `begin()`: Change `this.pending.length >= 4` to a different threshold to control how many frames can be queued before timing is skipped.

### Changing Result Aggregation Logic
1. Modify the conditional inside `poll()`: Change `if (!disjoint)` to alter which results are counted towards the average (e.g., always count, or count only if a different condition is met).

## Contracts & pitfalls
- The `poll()` method must be called frequently (e.g., once per frame) to process results; failure to do so means results are not read.
- The `begin()` method will skip timing if `this.pending.length` reaches 4, meaning older frames might not be timed if the polling rate is too slow.
- The `poll()` logic assumes that if `disjoint` is false, the result should be aggregated into `this.total`.
- The `takeAverage()` method resets the internal counters (`this.total` and `this.count`) after returning the average.

## Configuration
No configuration.
