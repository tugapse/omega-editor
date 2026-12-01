## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **EngineQualityService** | [src/editor/services/engine-quality.service.ts](/src/editor/services/engine-quality.service.ts) |

This component manages the quality settings for rendering within the editor environment, separating the preview quality (managed in the editor's settings) from the persistent quality settings stored within the scene itself. Its primary responsibility is to provide mechanisms to synchronize these two states, allowing users to preview settings locally and then apply or reset them against the loaded scene data.

It functions as a core service within the application's architecture, acting as a bridge between the transient UI state (via [EditorSettingsService](/src/editor/services/editor.settings.md)) and the persistent data model of the scene (via functions in [quality-model](/src/editor/quality/quality-model.md)). It relies on [EditorService](/src/editor/services/editor.service.md) to access the currently active scene.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `scene` | Getter | Returns the currently active `Scene` object, or `null` if none is loaded. |
| `preview` | Getter | Returns the current `QualityOverrides` object derived from the editor's settings preview. |
| `setPreview(key: K, value: QualityOverrides[K] | undefined)` | Method | Updates a specific key in the preview settings, cleans the value, and applies the change to the settings service. |
| `applyPreviewPreset(q: RenderQuality)` | Method | Applies a predefined `RenderQuality` preset to the preview settings, preserving the `treeDensity`. |
| `resetPreview()` | Method | Clears all preview settings by resetting the editor's preview state to an empty object. |
| `copyPreviewToScene()` | Method | Copies the current preview settings into the active scene, then resets the preview state. |
| `readScene()` | Method | Reads the persistent `SceneQuality` from the active scene, returning `null` if no scene is present. |
| `setScene(key: SceneQualityKey, value: number \| boolean)` | Method | Writes a specific quality value (`number` or `boolean`) to the active scene, after taking a snapshot. |
| `applyScenePreset(q: RenderQuality)` | Method | Applies a predefined `RenderQuality` preset directly to the active scene, after taking a snapshot. |
| `suggestedQuality()` | Method | Calculates and returns the `RenderQuality` that the engine suggests based on the available graphics capabilities (`this.editor.gl`). |
| `resetScene()` | Method | Restores the scene's quality values to the state captured when the scene was initially loaded, using stored snapshots. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service maintains a `WeakMap` (`snapshots`) to store historical quality states for each `Scene` object. When any quality change is initiated (via `copyPreviewToScene`, `setScene`, or `applyScenePreset`), the `snapshot` method is called to either extend the existing snapshot or create a new one. This ensures that the state before the modification is recorded. The `resetScene` method utilizes these snapshots to revert the scene's quality.
- **Side Effects:** Mutates external state by calling `this.settings.apply()` to persist changes to the editor settings, and by calling functions in [quality-model](/src/editor/quality/quality-model.md) which read from and write to the active `Scene` object.
- **Error Handling:** The methods that interact with the scene (`readScene`, `setScene`, etc.) include checks (`if (!scene) return;`) to gracefully handle cases where no scene is currently loaded.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [omega-game-engine](/src/omega-game-engine.md), [EditorService](/src/editor/services/editor.service.md), [EditorSettingsService](/src/editor/services/editor.settings.md), [quality-model](/src/editor/quality/quality-model.md)