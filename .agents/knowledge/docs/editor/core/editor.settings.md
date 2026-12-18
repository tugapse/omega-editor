# EditorSettingsService (`src/editor/core/editor.settings.ts`)

This service manages the application's editor settings, persisting them to `localStorage` and providing a reactive stream for components to monitor changes.

## Look here to
- How do I retrieve the current, immutable editor settings object?
- Where is the key used to store settings in `localStorage`?
- How can I trigger a save and notify all subscribers of a settings change?
- How does the service initialize itself when the application starts?

## Not here
- The structure and definition of the settings object itself: defined in [editor/core/editor-settings.md](/editor/core/editor-settings.md).
- The specific logic for reading/writing JSON from `localStorage`: handled by methods on the `EditorSettings` object.

## How it works
### Initialization Flow
1. The `constructor` runs, attempting to retrieve data using `localStorage.getItem(this.storageKey)`.
2. If `item` exists, `this._settings.fromJson(JSON.parse(item))` loads the state from storage.
3. If `item` does not exist, `this.saveSettings()` is called to initialize and save default settings.
4. `this.onSettingsChanged` is initialized as a `BehaviorSubject` using the current state of `this._settings`.

### Applying Changes Flow
1. A consumer calls `apply()`.
2. `this.saveSettings()` is executed, persisting the current state to `localStorage`.
3. `this.onSettingsChanged.next(this._settings)` emits the updated settings to all subscribed components.

## Changing it
### Changing the localStorage Key
1. Modify the `storageKey` property in `EditorSettingsService`.
2. Ensure all components reading or writing settings are aware of the new key name.

### Modifying Initialization Logic
1. Adjust the logic within the `constructor` to change the fallback behavior if `localStorage` is unavailable or empty.
2. If changing the default save behavior, ensure `this.saveSettings()` is called appropriately.

## Contracts & pitfalls
- The service relies on `localStorage` being available and functional for persistence.
- The `EditorSettings` object must correctly implement `fromJson` and `toJsonObject` to ensure data integrity between memory and storage.
- Components must subscribe to `onSettingsChanged` to react to updates; reading `settings` directly provides only the current snapshot.

## Configuration
No configuration.
