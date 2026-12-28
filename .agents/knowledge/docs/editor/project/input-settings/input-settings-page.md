# InputSettingsPage (`src/editor/project/input-settings/input-settings-page.ts`)

This component manages the user interface for configuring game actions and the input devices (keys, buttons, sticks) that trigger them within a project.

## Look here to
- How do I add a new input map configuration?
- Where is the logic to switch between different input maps?
- How is the default set of input maps applied to a new project?
- How do I rename or remove an existing input map?
- Which component handles the display of general settings alongside input settings?

## Not here
- The definition of input action types (`InputActionType`): see [runtime/input-settings.md](/runtime/input-settings.md).
- The structure of the input settings data (`InputSettingsData`): see [runtime/input-settings.md](/runtime/input-settings.md).
- The internationalization setup: see [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Initializing Input Settings Page
1. The `InputSettingsPage` component initializes by injecting `ProjectSettingsService` and `InputSettingsState`.
2. It derives a list of available maps using `this.maps` from `this.state.config().maps`.
3. It determines the currently shown map using `this.shown()`, which defaults to the first map if no previous map was selected.
4. The currently active map configuration is exposed via `this.map`.

### Adding a New Map
1. `addMap()` is called, which retrieves the current map list (`before`).
2. `this.state.set()` is called to add a new map using `InputEdits.addMap`.
3. `this.shown.set()` updates the shown map to the newly added map, or retains the previous selection if the new map is not found in the updated list.

### Renaming an Input Map
1. `renameMap(event)` captures the input value from the target HTML element.
2. `InputEdits.name()` validates the new name.
3. If `this.state.set()` successfully updates the map name, `this.shown.set(next)` updates the active map identifier.
4. If the update fails, the input box value is reverted to the current map name (`this.shown()`).

### Removing an Input Map
1. `removeMap()` calls `this.state.set()` with `InputEdits.removeMap` using the currently shown map identifier.

### Toggling Map Enablement
1. `setEnabled(event)` captures the checked state from the input element.
2. `this.state.set()` updates the configuration using `InputEdits.setEnabled` for the currently shown map.

### Adding a New Action
1. `addAction(type)` calls `this.state.set()` to add a new action configuration to the current map, using the provided `InputActionType`.

### Applying Defaults
1. `useDefaults()` calls `this.state.set()` to overwrite the current configuration with the maps provided by `InputSettingsData.defaults().maps`.

## Changing it
### Changing the default map selection logic
1. Modify the computation logic within `linkedSignal` for `this.shown` to alter how the initial map is selected when `before` is null or empty.
2. Ensure `this.maps` correctly reflects the state before and after the change.

### Implementing a new map creation flow
1. Implement a new helper function similar to `addMap()` if the creation process requires more steps than just calling `InputEdits.addMap`.
2. Update the component's template to trigger this new flow.

## Contracts & pitfalls
- The `this.shown()` signal must always resolve to a valid map identifier present in `this.state.config().maps` if maps exist, otherwise it resolves to `''`.
- `InputEdits` functions must correctly handle the state object passed to them to ensure atomic updates to `this.state`.
- `this.shown()` is used as the primary key for all modifications (`renameMap`, `removeMap`, etc.), so its value must be accurate before calling state setters.

## Configuration
No configuration.
