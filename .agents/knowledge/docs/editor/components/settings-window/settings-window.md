## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| SettingsWindow | /editor/components/settings-window/settings-window.ts |

This component is responsible for rendering and managing the user interface for editing various configuration parameters within the editor application. It provides structured views for different settings sections, such as Viewport Camera properties, allowing users to adjust numerical values via sliders and input boxes.

It functions as a primary configuration view component within the application's settings subsystem. It interacts heavily with the [EditorSettingsService](/editor/services/editor.settings.md) to read and persist the current state, and utilizes the [WindowService](/editor/services/window.service.md) to manage related modal windows, such as the engine quality settings.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `SettingsWindow` | Class | Manages the state and presentation of editor settings. |
| `openEngineQuality()` | Method | Opens the dedicated engine quality settings window using the injected `WindowService`. |
| `camera` | Getter | Returns the current `ViewportCameraSettings` object for the viewport camera. |
| `value(field: NumberField)` | Method | Retrieves the current numerical value for a specified setting field. |
| `setNumber(field: NumberField, e: Event)` | Method | Updates a numerical setting based on user input, clamping the value between defined min/max, and applies the change. |
| `setButton(key: 'lookButton' | 'panButton', e: Event)` | Method | Updates the selection for a camera control button, ensuring mutual exclusivity between look and pan buttons. |
| `resetCamera()` | Method | Resets all viewport camera settings back to the predefined default values. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component maintains an internal state (`section`) to control which settings panel is visible. It exposes predefined arrays (`lensFields`, `moveFields`) defining the structure and constraints of the editable settings. When a user interacts with a field, the component validates the input, clamps the value within the defined bounds, and then calls `this.settingsService.apply()` to persist the change.
- **Side Effects:** The component interacts with the external state managed by `EditorSettingsService` (reading/writing settings) and calls `openEngineQualityWindow` via `WindowService` to trigger external UI presentation.
- **Error Handling:** Input validation is performed in `setNumber` by checking if the parsed value is finite (`!Number.isFinite(v)`). The `setNumber` method also clamps the input value to ensure it remains within the `min` and `max` constraints defined in the `NumberField` interface.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/common`, `@angular/core`
- **Internal:** [editor/interfaces/editor-settings.md](/editor/interfaces/editor-settings.md), [editor/services/window.service.md](/editor/services/window.service.md), [editor/services/editor.settings.md](/editor/services/editor.settings.md)
