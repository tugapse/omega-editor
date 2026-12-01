## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| SettingsWindow | [src/editor/components/settings-window/settings-window.ts](/src/editor/components/settings-window/settings-window.ts) |

This component is responsible for rendering the user interface for editing various application settings, specifically managing the viewport camera parameters. It provides a structured view allowing users to adjust numerical values (like field of view or movement speed) and select configuration options (like look/pan buttons) through dedicated UI fields.

It acts as a presentation layer component that interfaces with the application's state management via [EditorSettingsService](/src/editor/services/editor.settings.md) and manages the display state using [WindowService](/src/editor/services/window.service.md). It encapsulates the logic for reading, modifying, and persisting these settings upon user interaction.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| SettingsWindow | Class | Manages the state and presentation logic for the editor settings window. |
| openEngineQuality | Method | Opens the dedicated window for engine quality settings by calling `openEngineQualityWindow`. |
| camera | Getter | Returns the current `ViewportCameraSettings` object held by the `EditorSettingsService`. |
| value | Method | Retrieves the numerical value for a specific setting field defined in `NumberField`. |
| setNumber | Method | Updates a specific numeric setting based on an input event, clamps the value between min/max, and applies the change via `EditorSettingsService`. |
| setButton | Method | Updates the selection for either `lookButton` or `panButton`, ensuring the other button's state is updated if a conflict occurs, and applies the change. |
| resetCamera | Method | Resets all camera settings to the predefined `DEFAULT_VIEWPORT_CAMERA` values and applies the change. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes with a default section ('viewportCamera') and defines structured arrays (`lensFields`, `moveFields`) containing configuration metadata. It uses getters and setters to interact with the `EditorSettingsService`'s state. Numeric inputs are validated and clamped between defined minimum and maximum bounds before being applied. Button settings involve a mutual exclusion logic where changing one button's selection forces the other button to adopt the value previously held by the changed button.
- **Side Effects:** Mutates external state by calling `this.settingsService.apply()` after any successful modification to the camera settings. It also calls `openEngineQualityWindow(this.windows)` to trigger the opening of another window service.
- **Error Handling:** Input validation is performed in `setNumber` by checking if the parsed value `v` is finite using `Number.isFinite(v)`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/common`, `@angular/core`
- **Internal:** [ViewportCameraSettings](/src/editor/interfaces/editor-settings.md), [WindowService](/src/editor/services/window.service.md), [EditorSettingsService](/src/editor/services/editor.settings.md)