## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **EditorSettingsService** | [editor/services/editor.settings.ts](/editor/services/editor.settings.ts) |

This component is responsible for managing the application's persistent editor settings. Its primary responsibility is to provide a centralized, observable mechanism for reading, updating, and saving user preferences, ensuring that settings persist across application sessions.

It functions as a core service within the application's state management layer. It interacts with the browser's `localStorage` to persist data, and it exposes settings via a `BehaviorSubject`, allowing other parts of the application, such as UI components or other services, to react immediately to any changes in the settings state, potentially involving components like [EditorSettings](/editor/interfaces/editor-settings.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `settings` | Getter | Returns the current instance of `EditorSettings`. |
| `onSettingsChanged` | BehaviorSubject | An observable stream that emits the current `EditorSettings` whenever they change. |
| `apply()` | Method | Persists the current settings to storage and notifies all subscribers of the change. |
| `saveSettings()` | Method | Serializes the current settings object and writes it to `localStorage`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service initializes by attempting to load settings from `localStorage` using a predefined key (`omg_settings`). If data is found, it deserializes it into the internal `_settings` object. If not found, it initializes with default settings and immediately saves them. The `apply()` method triggers both saving and broadcasting the new state via `onSettingsChanged`.
- **Side Effects:** Reads from and writes to the browser's `localStorage`.
- **Error Handling:** The constructor handles the case where `localStorage.getItem(this.storageKey)` returns `null` by falling back to saving default settings.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- None

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `rxjs`
- **Internal:** [EditorSettings](/editor/interfaces/editor-settings.md)