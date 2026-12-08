## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EditorSettingsService | /editor/services/editor.settings.ts |

This component is responsible for managing the application's editor configuration settings. Its primary duty is to provide a centralized, observable source for these settings, ensuring that the application state remains consistent across different parts of the system. It handles the persistence of these settings by reading from and writing to the browser's local storage.

The `EditorSettingsService` acts as a singleton service within the application architecture. It encapsulates the logic for loading initial settings from persistent storage, providing a reactive stream (`onSettingsChanged`) for components to subscribe to changes, and exposing methods to explicitly save and apply modifications to the settings object, which is defined in [editor/interfaces/editor-settings.md](/editor/interfaces/editor-settings.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `settings` | Getter | Returns the current instance of `EditorSettings`. |
| `onSettingsChanged` | BehaviorSubject | An observable stream that emits the current `EditorSettings` whenever a change is applied. |
| `apply()` | Method | Persists the current settings to local storage and notifies all subscribers of the change. |
| `saveSettings()` | Method | Serializes the current settings object and writes it to local storage under the key "omg_settings". |

## 3. Implementation Details & Side Effects
- **Core Logic:** Upon instantiation, the service attempts to retrieve settings from `localStorage`. If data exists, it parses and populates the internal `_settings` object. If not, it initializes the settings and immediately saves them. The `apply()` method triggers a save and pushes the current state to the `onSettingsChanged` subject.
- **Side Effects:** Reads from and writes to the browser's `localStorage`.
- **Error Handling:** No explicit error handling for `JSON.parse` or `localStorage` operations is shown; failures in these operations will propagate as runtime errors.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`
- **Internal:** [editor/interfaces/editor-settings.md](/editor/interfaces/editor-settings.md)
