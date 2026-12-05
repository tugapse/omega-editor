## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| FrameStatsService | /editor/services/frame-stats.service.ts |

This component is responsible for tracking and exposing performance metrics related to the rendering frame rate of the application's canvas. It maintains a circular buffer (ring) to store the time duration between consecutive drawn frames and the precise timestamp of when each frame occurred. This data is crucial for visualizing performance trends over time.

The `FrameStatsService` acts as a specialized service layer, decoupling the raw performance data collection from the rendering logic. It receives frame timing data, typically from the canvas component, and provides methods to query recent frame history or the latest calculated averages, which are then consumed by visualization components like those described in [editor/components/canvas/canvas.md](/editor/components/canvas/canvas.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `FrameStatsService` | Class | Manages the collection and retrieval of frame timing statistics. |
| `latest` | Signal | Provides the most recent aggregated engine statistics, updated once per second. |
| `push(ms: number, now: number)` | Method | Records a single frame's duration (`ms`) and its timestamp (`now`) into the internal ring buffer. |
| `recent(seconds: number, now: number)` | Method | Retrieves an array of frame statistics for the specified duration, ordered from oldest to newest. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service uses a fixed-size `Float32Array` (`ring`) and `Float64Array` (`stamps`) to implement a circular buffer. The `push` method increments a head pointer modulo the capacity to store new data. The `recent` method iterates backward from the current count, calculating the age of each stored frame relative to the provided `now` timestamp to filter results within the requested `seconds`.
- **Side Effects:** None. The service operates entirely in memory, manipulating internal arrays and Angular Signals.
- **Error Handling:** None explicitly documented; standard JavaScript array/math operations are used.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [editor/components/canvas/canvas.md](/editor/components/canvas/canvas.md)
