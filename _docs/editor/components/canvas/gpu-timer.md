## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| GpuTimer | [src/editor/components/canvas/gpu-timer.ts](/src/editor/components/canvas/gpu-timer.ts) |

This component is designed to measure the time spent executing rendering commands on the GPU using WebGL2's `EXT_disjoint_timer_query_webgl2` extension. It allows for non-blocking measurement of GPU frame times, enabling performance profiling without stalling the main rendering loop while waiting for query results.

It functions as a specialized utility within the rendering pipeline, typically integrated into the main canvas or rendering context management system to provide metrics for performance analysis, potentially feeding data into a larger profiling service or display component.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| GpuTimer | Class | Manages GPU timer queries for frame timing. |
| GpuTimer.supported | Getter | Returns `true` if the necessary `EXT_disjoint_timer_query_webgl2` extension is available on the context. |
| GpuTimer.begin() | Method | Starts timing the GPU work for the current frame, subject to internal throttling limits. |
| GpuTimer.end() | Method | Stops the current timing measurement and queues the query for later polling. |
| GpuTimer.poll() | Method | Checks pending queries to see if they have completed, retrieves the results, and processes them. |
| GpuTimer.takeAverage() | Method | Calculates and returns the average GPU time across all collected samples, resetting the internal counters. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `GpuTimer` maintains a queue of pending `WebGLQuery` objects. `begin()` initiates a timer query using `gl.beginQuery()`. `end()` finalizes the query and adds it to the pending queue. `poll()` iterates through the pending queue, checks for result availability using `gl.getQueryParameter()`, retrieves the time in nanoseconds, and aggregates the results if the disjoint timing mode is active. `takeAverage()` computes the mean from the accumulated total time and count.
- **Side Effects:** Interacts directly with the `WebGL2RenderingContext` (`gl`) to issue queries, begin/end timing, and retrieve parameters, thus mutating the state of the WebGL rendering context.
- **Error Handling:** The component checks for the existence of the required extension (`this.ext`) before performing any timing operations. It also includes internal checks to prevent starting new queries if the timer is already running or if the pending queue exceeds a threshold (4).

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** None