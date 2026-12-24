# ViewportCameraSection (`src/editor/shell/settings-window/viewport-camera-section/viewport-camera-section.ts`)

This component manages the user interface and logic for configuring the editor's viewport camera settings, including lens properties, movement speeds, and input button mappings.

## Look here to
- How do I modify the default values for 'fieldOfView' or 'moveSpeed'?
- Where is the logic to ensure 'lookButton' and 'panButton' settings remain consistent when one is changed?
- How can I change the range (min/max/step) for a specific numeric setting like 'nearPlane'?
- What is the entry point for applying changes to the settings service?
- How is the camera settings object retrieved from the `EditorSettingsService`?

## Not here
- The definition of `ViewportCameraSettings` or `DEFAULT_VIEWPORT_CAMERA`: found in [editor/core/editor-settings.md](/editor/core/editor-settings.md).
- The mechanism for applying settings globally: handled by `EditorSettingsService` ([editor/core/editor.settings.md](/editor/core/editor.settings.md)).
- Translation strings: managed by the i18n utility ([i18n/i18n.md](/i18n/i18n.md)).

## How it works
### Initialization and Data Definition
1. The component initializes by defining `lensFields` and `moveFields`, which are arrays of `NumberField` objects, mapping specific keys from `ViewportCameraSettings` to UI constraints (min, max, step).
2. It defines `buttons`, an array mapping mouse button values (0, 1, 2) to display labels.
3. The constructor injects `EditorSettingsService` to gain access to the current settings state.

### Retrieving and Modifying Camera State
1. The `camera` getter retrieves the current `ViewportCameraSettings` object from `this.settingsService.settings.viewportCamera`.
2. `value(field: NumberField)` reads the current value for a specified field key from the `camera` object.
3. `setNumber(field: NumberField, e: Event)` reads the input value, clamps it between `field.min` and `field.max`, updates `this.camera[field.key]`, and calls `this.settingsService.apply()`.
4. `setButton(key: 'lookButton' | 'panButton', e: Event)` reads the selected button value, enforces the constraint that the *other* control adopts the value of the one being changed if they conflict, updates the relevant key, and calls `this.settingsService.apply()`.
5. `resetCamera()` overwrites the current `this.camera` object with `DEFAULT_VIEWPORT_CAMERA` and calls `this.settingsService.apply()`.

## Changing it
### Adjusting Numeric Field Constraints
1. Locate the `lensFields` or `moveFields` array in `ViewportCameraSection`.
2. Modify the `min`, `max`, or `step` properties for the desired `NumberField` entry.
3. If the change affects how the UI renders, ensure the corresponding HTML template in `./viewport-camera-section.html` correctly binds to these constraints.

### Implementing a New Numeric Setting
1. Define a new entry in either `lensFields` or `moveFields` using the `NumberField` structure, ensuring the `key` matches a property in `ViewportCameraSettings`.
2. If the new setting requires a specific UI element type (e.g., a slider vs. an input box), update the associated template logic in `./viewport-camera-section.html`.
3. Ensure the new key is present in `ViewportCameraSettings` defined in [editor/core/editor-settings.md](/editor/core/editor-settings.md).

### Modifying Button Conflict Resolution
1. Modify the logic inside `setButton` in `ViewportCameraSection` to change how the "other" control adopts the value when a conflict is detected.
2. If the conflict resolution logic needs to be more complex, consider extracting it into a helper method within this component.

## Contracts & pitfalls
- The `setNumber` method relies on the input element being a valid HTML input element (`HTMLInputElement`) and the value being a finite number; invalid inputs are silently ignored.
- The `setButton` method enforces a specific mutual exclusivity contract: if setting A is changed, it checks if the *other* setting (B) matches A's new value; if so, B is forced to A's new value.
- Changes to `NumberField` keys must correspond exactly to keys present in `ViewportCameraSettings` from [editor/core/editor-settings.md](/editor/core/editor-settings.md).
- The component relies on `EditorSettingsService` to correctly persist and retrieve the `viewportCamera` subset of settings.

## Configuration
No configuration.
