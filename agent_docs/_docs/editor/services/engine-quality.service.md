## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **EngineQualityService** | [src/editor/services/engine-quality.service.ts](/src/editor/services/engine-quality.service.ts) |

This component manages the quality settings for the rendering engine, providing mechanisms to control both a live "preview" state and persistent "scene" quality settings. Its primary responsibility is to mediate between the editor's immediate preview settings (held in `EditorSettingsService`) and the persistent quality data associated with a specific loaded `Scene`.

It functions as a dedicated service within the editor's architecture, acting as a bridge between the UI-facing preview controls and the persistent state management of the `Scene`. It relies heavily on `EditorService` to track the currently active scene and `EditorSettingsService` to manage the transient preview overrides.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `scene` | Getter | Returns the currently active `Scene` object, or `null` if none is loaded. |
| `preview` | Getter | Returns the current `QualityOverrides` object derived from the editor's settings for preview. |
| `setPreview(key, value)` | Method | Updates a specific key within the preview overrides, cleans the value, and applies the change to settings. |
| `applyPreviewPreset(q)` | Method | Applies a predefined `RenderQuality` preset to the preview settings, preserving the `treeDensity`. |
| `resetPreview()` | Method | Clears all preview overrides, resetting the preview state to default. |
| `copyPreviewToScene()` | Method | Transfers the current preview settings into the active scene's quality data, then clears the preview. |
| `readScene()` | Method | Reads the persistent quality settings from the current scene, returning a `SceneQuality` object or `null`. |
| `setScene(key, value)` | Method | Writes a specific quality value (number or boolean) to the current scene's persistent quality data. |
| `applyScenePreset(q)` | Method | Applies a predefined `RenderQuality` preset directly to the active scene's quality settings. |
| `suggestedQuality()` | Method | Calculates and returns the engine's suggested `RenderQuality` based on the editor's GPU availability (`editor.gl`). |
| `resetScene()` | Method | Restores the scene's quality settings to the state they were in when the scene was initially loaded, using stored snapshots. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service maintains a `WeakMap` (`snapshots`) to track the initial state of every loaded `Scene`. When a scene is loaded, a snapshot is taken. Subsequent changes are either applied to the live preview (which updates `EditorSettingsService`) or written directly to the scene object via `writeSceneQuality`. The `snapshot` method handles the creation or extension of these state records.
- **Side Effects:** Mutates the state managed by `EditorSettingsService` via `this.settings.apply()`, which affects the editor's view. It also mutates the state of the active `Scene` object by calling `writeSceneQuality` and `applyScenePreset`.
- **Error Handling:** The service checks for the existence of `this.scene` before attempting to read, write, or snapshot scene data, returning early (`return;`) if no scene is present.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [omega-game-engine](/omega-game-engine.md), [@editor/quality/quality-model](/editor/quality/quality-model.md), [./editor.service](/./editor.service.ts.md), [./editor.settings](/./editor.settings.ts.md)