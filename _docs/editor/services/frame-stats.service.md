## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **FrameStatsService** | [src/editor/services/frame-stats.service.ts](/src/editor/services/frame-stats.service.ts) |

This service is responsible for tracking and exposing performance metrics related to the rendering frame rate of the editor canvas. It maintains a rolling buffer (a ring buffer) of frame times and timestamps, allowing consumers to analyze recent rendering performance over time. It also provides a mechanism to store the canvas's latest calculated averages.

Architecturally, this component functions as a dedicated service layer, providing time-series performance data to other parts of the application, such as visualization or debugging tools. It interacts with the canvas component, specifically consuming `EngineStats` from [Canvas](/editor/components/canvas/canvas.md) to update its latest metrics.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `FrameStatsService` | Class | Manages the collection and retrieval of frame timing statistics. |
| `latest` | Signal | A signal holding the canvas's latest calculated averages (`EngineStats` or `null`). |
| `push(ms: number, now?: number)` | Method | Records a single frame's duration (`ms`) and the time it occurred (`now`), updating the internal ring buffer. |
| `recent(seconds: number, now?: number)` | Method | Retrieves an array of frame data points from the last specified number of seconds, formatted as `[age in s, ms]`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service uses a fixed-size circular buffer (`ring` and `stamps`) to store frame durations and timestamps. The `push` method increments the head pointer modulo the capacity, ensuring data overwrites the oldest entries when the buffer is full. The `recent` method iterates backward from the current count, calculating the age of each stored frame relative to the provided `now` timestamp and filtering based on the `seconds` parameter.
- **Side Effects:** None, other than internal state mutation within the service instance.
- **Error Handling:** None explicitly implemented; relies on standard JavaScript array/math operations.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `performance.now()` (Browser/Node global)
- **Internal:** [Canvas](/editor/components/canvas/canvas.md)