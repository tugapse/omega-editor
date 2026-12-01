## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **quality-model.spec** | [src/editor/quality/quality-model.spec.ts](/src/editor/quality/quality-model.spec.ts) |

This file serves as the unit and integration test suite for the quality model logic within the editor. Its primary responsibility is to verify the correctness of functions related to reading, writing, and applying quality settings across different components like `Scene`, `TerrainBehaviour`, and `TerrainGrassBehaviour`. It ensures that quality presets behave as expected when applied to scenes and that state transitions are handled correctly during quality migration and copying.

Architecturally, this file acts as a validation layer, testing the interaction between core engine concepts (`omega-game-engine` types) and editor services (`@editor/services/editor.service`, `@editor/services/engine-quality.service`). It specifically tests how settings persist across different layers, such as the local browser storage (`localStorage`) versus the in-memory scene state.

## 2. Public API & Interfaces
This file contains no public exports.

## 3. Implementation Details & Side Effects
- **Core Logic:** The file contains several test suites (`describe` blocks) that execute specific scenarios. Key logic includes simulating terrain setup via `terrainScene()`, testing preset matching using `matchingPreview`, validating multi-terrain quality reading/writing using `readSceneQuality` and `writeSceneQuality`, and verifying state persistence across service calls like `service.setPreview` interacting with `localStorage`.
- **Side Effects:** The code explicitly interacts with global state via `localStorage` within the `EngineQualityService` tests. It also simulates UI interaction by calling `openEngineQualityWindow`.
- **Error Handling:** Tests assert expected behaviors (e.g., `toBeNull()`) when invalid or incomplete data is passed to functions like `matchingPreview` or `matchingScene`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- None

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/core/testing`
- **Internal:** [omega-game-engine](/omega-game-engine.md), [@editor/interfaces/editor-settings](/editor/interfaces/editor-settings.md), [@editor/services/editor.service](/editor/services/editor.service.md), [@editor/services/editor.settings](/editor/services/editor.settings.md), [@editor/services/engine-quality.service](/editor/services/engine-quality.service.md), [@editor/services/window.service](/editor/services/window.service.md), [@editor/components/engine-quality-window/engine-quality-window](/editor/components/engine-quality-window/engine-quality-window.md)