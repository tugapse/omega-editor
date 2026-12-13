# SettingsWindow (`src/editor/components/settings-window/settings-window.ts`)

This component manages the user interface for editing various editor settings, primarily focusing on the viewport camera parameters, and persists these changes via the `EditorSettingsService`.

## Look here to
- change the default values for viewport camera settings like `fieldOfView` or `nearPlane`
- implement a new section in the settings window, such as a new camera control group
- modify how setting changes are persisted or applied after user input
- adjust the logic for button state synchronization when setting `lookButton` or `panButton`
- find the source of the available camera settings structure (`ViewportCameraSettings`)

## Not here
- The definition of the camera settings structure: found in [editor/interfaces/editor-settings.md](/editor/interfaces/editor-settings.md).
- The mechanism for persisting and applying settings: handled by [editor/services/editor.settings.md](/editor/services/editor.settings.md).
- The service responsible for managing open windows: located in [editor/services/window.service.md](/editor/services/window.service.ts).
- Internationalization translations: managed by [i18n/i18n.md](/i18n/i18n.ts).

## How it works
### Initializing Settings Window
1. The `SettingsWindow` component initializes with a default `section` set to `'viewportCamera'`.
2. It exposes predefined arrays (`lensFields`, `moveFields`, `buttons`) containing configuration objects that map to specific camera settings keys.
3. The constructor injects `EditorSettingsService` and `WindowService`.

### Retrieving Camera State
1. The `camera` getter retrieves the current `ViewportCameraSettings` object from `this.settingsService.settings.viewportCamera`.
2. The `value(field: NumberField)` method reads the current value for a given field key from the `camera` object.

### Updating Numeric Settings
1. The `setNumber(field: NumberField, e: Event)` method reads the input value, validates it as a finite number, and clamps it between `field.min` and `field.max`.
2. The updated value is applied to `this.camera[field.key]`, and `this.settingsService.apply()` is called to persist the change.

### Updating Button States
1. The `setButton(key: 'lookButton' | 'panButton', e: Event)` method reads the selected value.
2. It checks if the *other* button's current state matches the new value; if so, it synchronizes the other button's state to match the current button's state.
3. The current button's state is set to the new value, and `this.settingsService.apply()` is called.

### Resetting Camera Settings
1. The `resetCamera()` method overwrites the current `this.camera` object using `Object.assign` with the values from `DEFAULT_VIEWPORT_CAMERA`.
2. `this.settingsService.apply()` is called to save the reset state.

## Changing it
### Adding a new numeric setting field
1. Define a new entry in `lensFields` or `moveFields` using the `NumberField` interface, ensuring `key` matches a property in `ViewportCameraSettings`.
2. Update the component's template (`settings-window.html`) to render the new field using the appropriate binding.
3. If the setting requires a new default, update `DEFAULT_VIEWPORT_CAMERA` in [editor/interfaces/editor-settings.md](/editor/interfaces/editor-settings.md).

### Implementing a new settings section
1. Add a new entry to the `sections` array, defining the new `id`, `label`, and `icon`.
2. Update the component's logic to handle the new `Section` type and potentially add new fields arrays corresponding to that section.

## Contracts & pitfalls
- The `setNumber` method enforces bounds checking (`Math.min(Math.max(v, field.min), field.max)`) before applying changes.
- The `setButton` method relies on the contract that only one button can be active; it enforces this by potentially overwriting the other button's state if a conflict is detected.
- Changes made via `setNumber` or `setButton` require calling `this.settingsService.apply()` to ensure persistence in the browser state.
- The `camera` getter assumes that `this.settingsService.settings.viewportCamera` always exists and conforms to `ViewportCameraSettings`.

## Configuration
No configuration.
