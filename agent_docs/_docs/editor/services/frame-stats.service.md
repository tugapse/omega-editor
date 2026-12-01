## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| FrameStatsService | [src/editor/services/frame-stats.service.ts](/src/editor/services/frame-stats.service.ts) |

This service is responsible for tracking and exposing performance statistics related to the rendering frame rate of the editor's canvas. It maintains a circular buffer (ring) to store the time taken between consecutive drawn frames, including GPU wait times, allowing for historical analysis of rendering performance. It also exposes the canvas's latest aggregated performance metrics on a periodic basis.

Architecturally, `FrameStatsService` functions as a dedicated performance monitoring utility service. It is provided at the root level (`providedIn: 'root'`) and is designed to be injected wherever frame timing data is needed, such as in components that visualize performance graphs, like those potentially using data from [Canvas](/editor/components/canvas/canvas.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| FrameStatsService | Class | Manages the collection and retrieval of frame timing data. |
| latest | Signal | A signal holding the canvas's latest aggregated performance statistics (`EngineStats | null`). |
| push(ms: number, now?: number) | Method | Records a single frame's duration (`ms`) and the timestamp (`now`) into the internal ring buffer. |
| recent(seconds: number, now?: number) | Method | Retrieves an array of historical frame data points from the last specified number of seconds, formatted as `[age in s, ms]` pairs. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service uses two fixed-size arrays, `ring` (for frame durations in milliseconds) and `stamps` (for timestamps in milliseconds), implemented as a circular buffer managed by `head` and `count`. The `push` method updates the buffer sequentially. The `recent` method iterates backward from the current count, calculating the age of each recorded stamp relative to the provided `now` time to filter results within the requested `seconds`.
- **Side Effects:** The service interacts with the global `performance.now()` function to capture timestamps. It does not interact with the network or filesystem.
- **Error Handling:** No explicit error handling or exception catching is implemented in the provided methods.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core` (for `Injectable`, `signal`), `performance.now()` (global object).
- **Internal:** [Canvas](/editor/components/canvas/canvas.md)