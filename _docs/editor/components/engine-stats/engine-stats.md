## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EngineStatsComponent | [editor/components/engine-stats/engine-stats.ts](/editor/components/engine-stats/engine-stats.ts) |

This component is responsible for displaying real-time performance metrics related to the editor's operational state. It encapsulates various timing data points—such as frame rates, update times, and render times—allowing developers and users to monitor the efficiency and performance bottlenecks within the application during active use.

Architecturally, `EngineStatsComponent` functions as a presentation layer UI component. It consumes performance data via the `stats` `@Input()` property, which adheres to the `EngineStats` interface, and emits a `closeRequested` event to signal external controllers when it should be hidden or dismissed.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| EngineStats | Interface | Defines the structure for performance statistics, including FPS, frame time, update time, render time, editor time, GPU time, browser time, and optional scene statistics. |
| EngineStatsComponent | Class | The main component responsible for rendering and managing the display of engine statistics. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component is configured to use `ChangeDetectionStrategy.OnPush`, meaning it only re-renders when its inputs (`stats`) change. It exposes a public property `compact` which references the `compactCount` function for potential use in rendering logic.
- **Side Effects:** None.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common`
- **Internal:** [MovableDirective](/editor/directives/moveable.directive.md), [Icon](/src/app/components/icon/icon.md), [SceneStats](/editor/scene/scene-stats.md)