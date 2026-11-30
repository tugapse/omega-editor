## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **EngineQualityWindow** | [src/editor/components/engine-quality-window/engine-quality-window.ts](/src/editor/components/engine-quality-window/engine-quality-window.ts) |

This component is responsible for providing a user interface to adjust various quality settings for the rendering engine, allowing users to switch between editing scene-specific values or applying temporary preview overrides. It manages the display of these settings, including dynamic elements like frame rate graphs and quality presets.

Architecturally, this component acts as a primary UI controller for engine configuration. It interacts heavily with [EngineQualityService](/src/editor/services/engine-quality.service.ts) to manage state, [FrameStatsService](/src/editor/services/frame-stats.service.ts) to display performance metrics, and [WindowService](/src/editor/services/window.service.ts) to control its visibility. It utilizes data structures defined in [quality-model](/src/editor/quality/quality-model.ts) to structure the available options.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `QualityMode` | Type | Defines the operational mode: 'preview' (override) or 'scene' (actual scene value). |
| `QualityField` | Interface | Defines a single adjustable setting, specifying its label, cost, kind, and whether it applies to scene values or preview overrides. |
| `QualityGroup` | Interface | Groups related `QualityField`s together, identified by an ID and label. |
| `openEngineQualityWindow` | Function | Opens the Engine Quality window, or brings it to the front, using the provided [WindowService](/src/editor/services/window.service.ts). |
| `EngineQualityWindow` | Class | The main component managing the UI, state, and interaction logic for engine quality settings. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component maintains two modes, 'preview' and 'scene', determining which set of quality values is active. It uses `requestAnimationFrame` for continuous rendering of a performance graph and sets up a recurring interval to periodically refresh the scene values from the [EngineQualityService](/src/editor/services/engine-quality.service.ts). State manipulation methods like `setNumber`, `setToggle`, and `setSelect` handle input changes, applying necessary scaling factors based on the active mode.
- **Side Effects:** Interacts with the browser's rendering loop via `requestAnimationFrame` and uses `window.setInterval` to poll for scene updates. It mutates the state managed by [EngineQualityService](/src/editor/services/engine-quality.service.ts) and [FrameStatsService](/src/editor/services/frame-stats.service.ts).
- **Error Handling:** The graph drawing logic includes checks for the existence of the canvas element and its 2D context, falling back gracefully if they are unavailable.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `omega-game-engine`
- **Internal:** [FrameStatsService](/src/editor/services/frame-stats.service.ts), [EngineQualityService](/src/editor/services/engine-quality.service.ts), [WindowService](/src/editor/services/window.service.ts), [quality-model](/src/editor/quality/quality-model.ts)