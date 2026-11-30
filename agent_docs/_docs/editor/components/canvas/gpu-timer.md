## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| GpuTimer | [src/editor/components/canvas/gpu-timer.ts](/src/editor/components/canvas/gpu-timer.ts) |

This class is designed to measure the time spent by the GPU executing rendering commands within a frame using WebGL2's `EXT_disjoint_timer_query_webgl2` extension. It allows for asynchronous timing, enabling the application to read back timing results for several frames later without blocking the rendering pipeline.

It functions as a low-level performance utility, fitting into the rendering pipeline component layer. It interacts directly with the `WebGL2RenderingContext` provided during instantiation to manage query objects and retrieve timing data.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| GpuTimer | Class | Manages GPU timing queries for frame performance measurement. |
| GpuTimer.supported | Property | Returns `true` if the necessary WebGL extension (`EXT_disjoint_timer_query_webgl2`) is available on the context. |
| GpuTimer.begin() | Method | Starts timing the current frame's GPU work. Skips execution if the extension is unavailable, another query is running, or too many queries are pending. |
| GpuTimer.end() | Method | Stops the current frame's timing and queues the resulting query for later polling. |
| GpuTimer.poll() | Method | Checks pending queries to see if their results are available. If available, it reads the time, updates the internal total, and deletes the query. |
| GpuTimer.takeAverage() | Method | Calculates and returns the average GPU time (in milliseconds) based on collected samples, resetting the internal counters afterward. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The class maintains a queue of pending `WebGLQuery` objects. `begin()` initiates a timer query, and `end()` queues the query. `poll()` iteratively checks the status of queued queries using `getQueryParameter(..., QUERY_RESULT_AVAILABLE)`. If available, it retrieves the result (`QUERY_RESULT`) and accumulates the time, respecting a disjoint check.
- **Side Effects:** Interacts heavily with the `WebGL2RenderingContext` (`this.gl`) to execute WebGL commands (`beginQuery`, `endQuery`, `getQueryParameter`, `deleteQuery`).
- **Error Handling:** The class includes checks to prevent execution if the required extension is missing (`!this.ext`) or if internal state constraints (like `this.running` or `this.pending.length`) are violated, returning early instead of throwing errors.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** None