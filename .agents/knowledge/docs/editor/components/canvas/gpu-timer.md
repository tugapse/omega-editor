## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| GpuTimer | [/editor/components/canvas/gpu-timer.ts](/editor/components/canvas/gpu-timer.ts) |

This component is designed to measure the time spent by the GPU executing rendering commands within a frame using WebGL2's `EXT_disjoint_timer_query_webgl2` extension. Its primary responsibility is to initiate timing queries before GPU work and retrieve the elapsed time asynchronously afterward, allowing for non-blocking performance profiling.

It functions as a specialized utility service within the rendering pipeline. It interfaces directly with the WebGL2 context to manage query objects, providing methods to start, stop, and poll the results of GPU timing measurements, which are then aggregated for average calculation.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `GpuTimer` | Class | Manages GPU timing queries using WebGL2 extensions. |
| `supported` | Property | Boolean indicating if the necessary GPU timer extension is available on the context. |
| `begin()` | Method | Starts timing for the current frame's GPU work. Skips if timing is already running or too many queries are pending. |
| `end()` | Method | Stops the current timing measurement and queues the query for later retrieval. |
| `poll()` | Method | Checks pending queries to see if results are available, extracts the time, and cleans up the query object. |
| `takeAverage()` | Method | Calculates and resets the running average of the recorded GPU times in milliseconds. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The class maintains a queue of pending `WebGLQuery` objects. `begin()` initiates a query using `gl.beginQuery()`. `end()` finalizes the query. `poll()` iteratively checks `gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)` to determine if the result is ready. If available, it retrieves the time in nanoseconds, converts it to milliseconds, and updates the running total and count.
- **Side Effects:** Interacts directly with the WebGL2 rendering context (`gl`) to issue queries, read parameters, and delete query objects, which constitutes interaction with the graphics API state.
- **Error Handling:** The methods defensively check for the existence of the required extension (`this.ext`) and the state of the running query (`this.running`) before executing timing operations to prevent runtime errors related to unsupported features.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** None
