# SettingsWindow (`src/editor/shell/settings-window/settings-window.ts`)

This component manages the user interface and logic for the editor's settings window, specifically handling sections for viewport camera properties and MCP tokens.

## Look here to
- How do I change the available sections in the settings window (e.g., add a 'rendering' tab)?
- Where is the logic to update a specific numeric setting like 'fieldOfView' while respecting min/max bounds?
- How can I trigger the opening of the engine quality settings window?
- What are the defined constraints (min/max/step) for the lens properties like 'nearPlane'?

## Not here
- The definition of `ViewportCameraSettings` or `DEFAULT_VIEWPORT_CAMERA`: see [editor/core/editor-settings.md](/editor/core/editor-settings.md).
- The global mechanism for applying settings changes: handled by [EditorSettingsService](/editor/core/editor.settings.md).
- The implementation of the `EngineQualityWindow`: see [editor/quality/engine-quality-window/engine-quality-window.md](/editor/quality/engine-quality-window/engine-quality-window.md).

## How it works
### Initialization and Structure
1. The `SettingsWindow` component initializes its `section` state to `'viewportCamera'` and defines the available navigation options in `sections`.
2. It pre-defines constant arrays, `lensFields` and `moveFields`, which structure the numeric inputs for the viewport camera using `NumberField` definitions.
3. The constructor injects `EditorSettingsService` and `WindowService` to manage state and window operations.

### Retrieving and Modifying Camera Settings
1. To get the current camera configuration, the `camera` getter accesses `this.settingsService.settings.viewportCamera`.
2. To read a specific value, `value(field: NumberField)` retrieves the value from `this.camera[field.key]`.
3. To update a numeric field, `setNumber(field: NumberField, e: Event)` parses the input, clamps the value between `field.min` and `field.max`, updates `this.camera`, and calls `this.settingsService.apply()`.
4. To reset settings, `resetCamera()` overwrites `this.camera` with `DEFAULT_VIEWPORT_CAMERA` and calls `this.settingsService.apply()`.

### Handling Button Assignments
1. `setButton(key: 'lookButton' | 'panButton', e: Event)` updates the selected button value (`v`) for either 'lookButton' or 'panButton'.
2. It enforces a mutual exclusion contract: if the other control (`other`) already has the value `v`, it adopts the current value of the control being changed (`this.camera[key]`) before setting the new value for `this.camera[key]`.
3. Finally, it calls `this.settingsService.apply()`.

## Changing it
### Adding a new numeric setting field (e.g., for 'mcpTokens')
1. Define the new field structure adhering to `NumberField` (key, label, min, max, step, etc.).
2. Add the new field definition to the appropriate array (`lensFields` or `moveFields`) or create a new array if it belongs to a different section.
3. Ensure the corresponding `key` matches a property in `ViewportCameraSettings` defined in [editor/core/editor-settings.md](/editor/core/editor-settings.md).
4. If the field is related to a new section, update the `sections` array and ensure the UI template (`settings-window.html`) supports rendering it.

### Implementing a new settings section (e.g., 'rendering')
1. Add a new entry to the `Section` type union.
2. Update the `sections` array in `SettingsWindow` with the new section's ID, label, and icon.
3. Implement the necessary logic within the component to handle the state change when this new section is selected.
4. Ensure the template (`settings-window.html`) has the necessary navigation and rendering logic for the new section.

## Contracts & pitfalls
- Numeric updates via `setNumber` are strictly clamped between `field.min` and `field.max` before being applied.
- The `setButton` method enforces a strict mutual exclusion contract between 'lookButton' and 'panButton'; if one button's value matches the other's, the other button adopts the first button's value upon change.
- The component relies on `EditorSettingsService` to persist and globally apply changes via `apply()`.
- The `camera` getter assumes that `this.settingsService.settings.viewportCamera` always contains a valid `ViewportCameraSettings` object.

## Configuration
No configuration.
