## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EditorSettingsService | [src/editor/services/editor.settings.ts](/src/editor/services/editor.settings.ts) |

This component is responsible for managing the application's persistent editor settings. Its primary responsibility is to provide a centralized, reactive mechanism for accessing, modifying, and persisting these settings across the application lifecycle. It abstracts the storage mechanism, ensuring settings can be loaded upon initialization and saved whenever changes are applied.

This service acts as a centralized state management utility within the application architecture. It utilizes `localStorage` for persistence, making it a critical piece of the application's configuration layer. It exposes its state via a `BehaviorSubject`, allowing other components, such as the UI layer, to react automatically to any changes made to the settings managed by [EditorSettings](/editor/interfaces/editor-settings.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `EditorSettingsService` | Class | Manages the lifecycle, persistence, and reactivity of editor settings. |
| `settings` | Getter | Returns the current instance of the `EditorSettings` object. |
| `onSettingsChanged` | BehaviorSubject | A reactive stream that emits the current `EditorSettings` whenever they are updated. |
| `apply()` | Method | Persists the current settings to local storage and notifies all subscribers of the change. |
| `saveSettings()` | Method | Serializes the current settings object and writes it to `localStorage` using the configured storage key. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service initializes by attempting to retrieve settings from `localStorage` using `storageKey`. If data exists, it parses and deserializes it into the internal `_settings` object. If not, it defaults to a new `EditorSettings` instance and immediately saves it. The `apply()` method triggers both saving and notifying subscribers.
- **Side Effects:** Reads from and writes to the browser's `localStorage` API.
- **Error Handling:** Implements a fallback mechanism by initializing with default settings if `localStorage.getItem(this.storageKey)` returns null.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- None

**Module Dependencies:**
- **Standard/External:** `rxjs`
- **Internal:** [EditorSettings](/editor/interfaces/editor-settings.md)