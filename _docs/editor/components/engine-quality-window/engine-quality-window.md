## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **EngineQualityWindow** | [editor/components/engine-quality-window/engine-quality-window.ts](/editor/components/engine-quality-window/engine-quality-window.ts) |

This component is responsible for providing a user interface to adjust various rendering and performance settings of the game engine. It manages two distinct operational modes: 'preview' mode, which applies temporary overrides to the engine settings, and 'scene' mode, which directly modifies the persistent quality settings of the current scene. It also integrates real-time performance monitoring via frame statistics.

Architecturally, this component acts as a complex UI controller and state manager for engine configuration. It interacts heavily with services like [EngineQualityService](/editor/services/engine-quality.service.md) to read and write settings, [FrameStatsService](/editor/services/frame-stats.service.md) to display performance graphs, and [WindowService](/editor/services/window.service.md) to manage its display lifecycle. It utilizes data models defined in [quality-model](/editor/quality/quality-model.md) to structure the available options.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `QualityMode` | Type | Defines the operational mode: 'preview' or 'scene'. |
| `QualityField` | Interface | Defines a single adjustable setting, specifying its label, cost, kind, and whether it applies to the scene or preview. |
| `QualityGroup` | Interface | Groups related `QualityField`s together, providing an ID and a label. |
| `openEngineQualityWindow` | Function | Opens the Engine Quality window, or brings it to the front, using the provided [WindowService](/editor/services/window.service.md). |
| `EngineQualityWindow` | Class | The main component implementing logic for displaying and manipulating engine quality settings. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component maintains state for the current quality mode ('preview' or 'scene') and manages the synchronization between the editor's preview overrides and the scene's actual values. It uses `requestAnimationFrame` for rendering a performance graph and sets up a recurring interval to periodically refresh the scene values from the [EngineQualityService](/editor/services/engine-quality.service.md). Logic includes methods to read raw values, calculate displayed values (applying factors), and handle user input for different field kinds (range, toggle, select).
- **Side Effects:** Mutates external state by calling methods on [EngineQualityService](/editor/services/engine-quality.service.md) to set scene or preview values. It also interacts with the browser's rendering loop via `requestAnimationFrame` and `window.setInterval` for performance tracking.
- **Error Handling:** Fallbacks are implemented for graph drawing if the canvas context is unavailable. Input setters (`setNumber`, `setToggle`, `setSelect`) include clamping logic based on field specifications (`min`/`max`) to prevent invalid state changes.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `requestAnimationFrame`, `window`
- **Internal:** [omega-game-engine](/omega-game-engine.md), [@editor/services/frame-stats.service](/editor/services/frame-stats.service.md), [@editor/services/engine-quality.service](/editor/services/engine-quality.service.md), [@editor/services/window.service](/editor/services/window.service.md), [@editor/quality/quality-model](/editor/quality/quality-model.md)