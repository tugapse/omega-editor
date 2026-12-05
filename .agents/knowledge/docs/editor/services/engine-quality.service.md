## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EngineQualityService | /editor/services/engine-quality.service.ts |

This component is responsible for managing and synchronizing rendering quality settings between the editor's preview state and the actual state of a loaded scene within the game engine. It provides mechanisms to adjust quality settings via a live preview interface, apply predefined quality presets, and manage scene-specific quality snapshots for restoration.

It functions as a service layer, bridging the gap between the editor's UI state (managed via `EditorSettingsService`) and the core engine's scene data (managed via `EditorService`). It ensures that changes made in the preview can be committed to the scene, or that the scene's state can be reverted to its initial loaded condition, referencing quality models defined in [editor/quality/quality-model.md](/editor/quality/quality-model.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `scene` | Getter | Returns the currently active `Scene` object, or `null` if none is loaded. |
| `preview` | Getter | Returns the current `QualityOverrides` object reflecting the editor's preview settings. |
| `setPreview` | Method | Updates a specific quality override key in the preview settings, applying the change immediately. |
| `applyPreviewPreset` | Method | Applies a predefined `RenderQuality` preset to the current preview settings. |
| `resetPreview` | Method | Clears all settings in the editor's preview state. |
| `copyPreviewToScene` | Method | Transfers the current preview settings into the active scene and then resets the preview state. |
| `readScene` | Method | Reads the quality settings currently stored within the active scene. |
| `setScene` | Method | Sets a specific quality value (number or boolean) for the active scene, creating a snapshot first. |
| `applyScenePreset` | Method | Applies a predefined `RenderQuality` preset directly to the active scene. |
| `suggestedQuality` | Method | Calculates and returns the quality preset suggested by the engine based on the current GL context. |
| `resetScene` | Method | Restores the scene's quality settings to the state they were in when the scene was initially loaded. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service maintains snapshots of the scene's quality state upon loading. It uses `WeakMap` to track these snapshots per `Scene` instance. State changes are managed by either updating the transient `preview` state (which affects the editor view) or by directly calling functions from [editor/quality/quality-model.md](/editor/quality/quality-model.md) to modify the persistent scene data.
- **Side Effects:** Interacts with external state via injected services: `EditorService` (subscribes to `onSceneLoaded`) and `EditorSettingsService` (reads/writes preview settings and calls `settings.apply()`). It also modifies the state of the active `Scene` object.
- **Error Handling:** The methods that operate on the scene (`readScene`, `setScene`, etc.) include checks (`if (!scene) return;`) to gracefully handle scenarios where no scene is currently loaded.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core` (for `inject`, `Injectable`), `omega-game-engine` (for `QualityOverrides`, `RenderPipelineSettings`, `RenderQuality`, `Scene`).
- **Internal:** [editor/quality/quality-model.md](/editor/quality/quality-model.md), [editor/services/editor.service.ts](/editor/services/editor.service.ts), [editor/services/editor.settings.ts](/editor/services/editor.settings.ts).
