## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **EngineStatsComponent** | [editor/components/engine-stats/engine-stats.ts](/editor/components/engine-stats/engine-stats.ts) |

This component is responsible for displaying real-time performance metrics related to the editor's operation. It aggregates various timing data—such as frame rates, update times, render times, and GPU usage—into a structured format, allowing users to monitor the editor's efficiency.

It functions as a dedicated UI component within the editor's interface, receiving performance data via an `@Input()` property (`stats`). It provides an output event (`closeRequested`) for external controllers to manage its visibility, fitting into the presentation layer of the application.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `EngineStats` | Interface | Defines the structure for performance statistics, including FPS, frame times, editor time, GPU time, and optional scene statistics. |
| `EngineStatsComponent` | Class | Angular component responsible for rendering the engine statistics UI. It accepts `stats` as input and emits a `closeRequested` event. |
| `compact` | Function | A reference to the `compactCount` function imported from `@editor/scene/scene-stats`, likely used for data aggregation or display formatting. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component is a declarative wrapper that binds to an input `stats` object. It utilizes Angular's `ChangeDetectionStrategy.OnPush` to optimize rendering, ensuring updates only occur when the input `stats` object reference changes.
- **Side Effects:** None. The component itself is passive, relying on input data, but it emits an event (`closeRequested`) which triggers side effects in consuming components.
- **Error Handling:** None explicitly defined within the component logic.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common`
- **Internal:** [MovableDirective](/editor/directives/moveable.directive.md), [Icon](/src/app/components/icon/icon.md), [SceneStats](/editor/scene/scene-stats.md)