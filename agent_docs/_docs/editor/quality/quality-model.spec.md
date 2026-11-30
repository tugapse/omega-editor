## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **quality-model.spec** | [src/editor/quality/quality-model.spec.ts](/src/editor/quality/quality-model.spec.ts) |

This file serves as the comprehensive unit and integration test suite for the quality modeling logic within the editor. Its primary responsibility is to validate how various quality settings—such as render scale, shadow map size, and terrain parameters—are defined, read, written, and applied across different contexts, including scene objects and editor settings. It ensures that preset definitions are correctly structured and that data migration between old and new quality models functions as expected.

Architecturally, this component functions as a testing harness that validates the behavior of core data models and services. It tests the interaction between the scene graph (manipulated via `Scene` and its entities), the editor state management (via `EditorSettings`), and the engine quality configuration (`EngineQuality`). It relies heavily on mocking and setup provided by Angular's testing utilities to isolate and verify the logic of functions like `previewPreset` and `writeSceneQuality`.

## 2. Public API & Interfaces
This file contains no public exports.

## 3. Implementation Details & Side Effects
- **Core Logic:** The tests implement several scenarios: validating that `previewPreset` correctly maps `RenderQuality` enums to specific configuration values; verifying that `readSceneQuality` correctly aggregates quality settings across multiple terrains, defaulting to 'mixed' when values conflict; and testing state persistence by simulating loading and applying settings via `EditorSettings`.
- **Side Effects:** The tests interact with external state mechanisms, specifically mocking `localStorage` to test persistence within `EngineQualityService`. The `terrainScene` helper function mutates internal state of `Scene`, `TerrainBehaviour`, `TerrainGrassBehaviour`, and `TerrainVegetationBehaviour` instances.
- **Error Handling:** The tests assert expected null or undefined returns when input data does not match known quality presets (e.g., `matchingPreview({})` returns `null`).

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/core/testing`
- **Internal:** [omega-game-engine](/omega-game-engine.md), [@editor/interfaces/editor-settings](/editor/interfaces/editor-settings.md), [@editor/services/editor.service](/editor/services/editor.service.md), [@editor/services/editor.settings](/editor/services/editor.settings.md), [@editor/services/engine-quality.service](/editor/services/engine-quality.service.md), [@editor/services/window.service](/editor/services/window.service.md), [@editor/components/engine-quality-window/engine-quality-window](/editor/components/engine-quality-window/engine-quality-window.md)