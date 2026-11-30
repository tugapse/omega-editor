## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| SettingsWindow | [src/editor/components/settings-window/settings-window.ts](/src/editor/components/settings-window/settings-window.ts) |

This component is responsible for presenting and managing the various configuration settings for the editor, specifically focusing on the viewport camera parameters. It provides a structured interface for users to adjust numeric values (like field of view or movement speed) and select discrete options (like look/pan buttons) through a dedicated settings window UI.

Architecturally, `SettingsWindow` acts as a presentation layer component that consumes and modifies the application's state via the [EditorSettingsService](/src/editor/services/editor.settings.md). It utilizes the [WindowService](/src/editor/services/window.service.md) to manage the lifecycle of its associated settings window, ensuring that changes are persisted correctly upon user interaction.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| SettingsWindow | Class | Manages the display and modification of editor settings, particularly camera settings. |
| openEngineQuality | Method | Opens the dedicated engine quality settings window using the injected [WindowService](/src/editor/services/window.service.md). |
| camera | Getter | Returns the current `ViewportCameraSettings` object for the viewport camera, sourced from [EditorSettingsService](/src/editor/services/editor.settings.md). |
| value | Method | Retrieves the current numeric value for a specific setting field defined in `NumberField`. |
| setNumber | Method | Updates a specific numeric setting based on user input from an HTML input element, clamping the value between min/max bounds and applying the change. |
| setButton | Method | Updates the selection for either `lookButton` or `panButton`, ensuring that the value chosen for one button is mirrored to the other if they were previously set differently. |
| resetCamera | Method | Resets all viewport camera settings back to the predefined `DEFAULT_VIEWPORT_CAMERA` values and applies the change. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes with predefined arrays of settings fields (`lensFields`, `moveFields`) and a list of selection buttons. It maintains the current camera state by reading from the [EditorSettingsService](/src/editor/services/editor.settings.md). User interactions trigger state updates, which are then immediately persisted to the service via `this.settingsService.apply()`. The `setButton` method implements a specific cross-dependency logic where changing one button's value affects the other.
- **Side Effects:** Mutates external state by calling `this.settingsService.apply()` to persist changes to the settings store. It also calls `openEngineQualityWindow` which interacts with the [WindowService](/src/editor/services/window.service.md).
- **Error Handling:** The `setNumber` method includes validation to ensure the parsed input value `v` is a finite number before applying the change.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/common`, `@angular/core`
- **Internal:** [ViewportCameraSettings](/src/editor/interfaces/editor-settings.md), [WindowService](/src/editor/services/window.service.md), [EditorSettingsService](/src/editor/services/editor.settings.md)