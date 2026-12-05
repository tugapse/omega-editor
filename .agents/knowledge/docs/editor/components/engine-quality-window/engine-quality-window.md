## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EngineQualityWindow | /editor/components/engine-quality-window/engine-quality-window.ts |

This component is responsible for providing a detailed, interactive interface for users to adjust the rendering quality settings of the game engine. It manages two distinct modes of operation: 'preview' mode, which applies temporary overrides to the current view, and 'scene' mode, which directly modifies the persistent quality settings of the loaded scene.

It serves as a primary configuration control panel within the editor application. It interacts heavily with the [EngineQualityService](/editor/services/engine-quality.service.md) to manage settings, the [FrameStatsService](/editor/services/frame-stats.service.md) to display real-time performance graphs, and the [WindowService](/editor/services/window.service.md) to control its visibility.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `QualityMode` | Type | Defines the operational mode: 'preview' or 'scene'. |
| `QualityField` | Interface | Defines a single configurable setting, specifying its label, cost, kind, and whether it applies to the scene or preview. |
| `QualityGroup` | Interface | Groups related `QualityField`s together, identified by an ID and label. |
| `openEngineQualityWindow` | Function | Opens the Engine Quality window, or brings it to the front, using the provided [WindowService](/editor/services/window.service.md). |
| `EngineQualityWindow` | Class | The main component managing the quality settings UI, handling state changes, and rendering performance graphs. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component maintains state for quality settings in two modes ('preview' and 'scene'). It uses `requestAnimationFrame` for continuous rendering of a performance graph and sets up a recurring interval to periodically refresh the scene values from the [EngineQualityService](/editor/services/engine-quality.service.md). It calculates displayed values by applying factors and rounding based on the selected mode.
- **Side Effects:** Interacts with the network/external state via the [EngineQualityService](/editor/services/engine-quality.service.md) to set and read scene/preview values. It reads/writes to the DOM via `ElementRef` to render the performance graph. It uses `window.setInterval` and `requestAnimationFrame`.
- **Error Handling:** The `drawGraph` method includes checks for the existence of the canvas element and its context before attempting drawing operations.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:**
    - [omega-game-engine](/omega-game-engine)
    - [FrameStatsService](/editor/services/frame-stats.service.md)
    - [EngineQualityService](/editor/services/engine-quality.service.md)
    - [WindowService](/editor/services/window.service.md)
    - [quality-model](/editor/quality/quality-model.md)
