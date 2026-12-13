# EditorSettingsService (`src/editor/services/editor.settings.ts`)

This service manages the application's editor settings, persisting them to local storage and broadcasting changes via an RxJS BehaviorSubject.

## Look here to
- How to load or initialize the editor settings from local storage upon service instantiation.
- Where to trigger a save of the current settings to local storage.
- How to subscribe to changes in the editor settings across the application.
- What the specific key used for local storage persistence is.

## Not here
- The structure or definition of the settings object itself: defined in [editor/interfaces/editor-settings.md](/editor/interfaces/editor-settings.md).
- The implementation of JSON serialization/deserialization for settings: handled within the `EditorSettings` interface.

## How it works
### Initialization Flow
1. The `EditorSettingsService` constructor runs.
2. It attempts to retrieve data using `localStorage.getItem(this.storageKey)`.
3. If `item` exists, it parses the JSON and calls `this._settings.fromJson()` to populate the internal state.
4. If `item` does not exist, it calls `this.saveSettings()` to write the default settings to local storage.
5. A `BehaviorSubject` (`onSettingsChanged`) is initialized with the current state of `this._settings`.

### Applying Changes Flow
1. A consumer calls `apply()`.
2. `this.saveSettings()` is called to persist the current state to local storage.
3. `this.onSettingsChanged.next(this._settings)` broadcasts the updated settings to all subscribers.

## Changing it
### Modifying the Local Storage Key
1. Change the value of `this.storageKey` in `EditorSettingsService`.
2. Ensure any consuming components that rely on this key are updated if the change breaks backward compatibility.

### Changing the Initialization Logic
1. Modify the conditional logic within the constructor to alter the default behavior (e.g., always load defaults instead of checking local storage).
2. If changing the default behavior, ensure `this.saveSettings()` is called appropriately to reflect the new default state immediately.

## Contracts & pitfalls
- The service relies on `localStorage` being available and functional.
- The `EditorSettings` object must correctly implement `fromJson` and `toJsonObject` to ensure data integrity during serialization/deserialization.
- Changes made via `apply()` are immediately persisted to `localStorage`.
- The `onSettingsChanged` BehaviorSubject holds the current state; subscribers should handle potential initial state if they subscribe before the constructor completes (though the constructor ensures it is initialized).

## Configuration
No configuration.
