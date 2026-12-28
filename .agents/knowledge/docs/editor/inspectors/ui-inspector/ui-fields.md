# UI Fields (`editor/inspectors/ui-inspector/ui-fields.ts`)

This file defines the schema for UI inspector input fields and provides utility methods for serializing and parsing these values between the UI and the underlying game engine properties.

## Look here to
- add a new input field (e.g., a custom property) to an existing UI component inspector
- change the field layout or order for a specific component like `UiButton` or `UiText`
- adjust the precision or rounding logic for numerical inputs displayed in the inspector
- modify how colors are converted between the UI hex representation and the `Color` engine object
- debug why a UI property value is not updating or being parsed correctly

## How it works

### Defining the Inspector Layout
1. The `UiField` union type defines the structure for different input types (number, slider, choice, etc.).
2. The `UI_SECTIONS` constant map acts as the source of truth, organizing `UiField` arrays into `UiSection` groups for every supported component class.
3. Builder functions (like `num`, `slide`, `choice`) automate the creation of these field objects, ensuring labels are auto-generated via a `snake` case transformation.

### Processing Inspector Values
1. The `UiFields` class provides static helper methods to bridge input types.
2. `parse` converts string input from UI fields into numbers, applying minimum value constraints.
3. `round` reduces floating-point noise for UI display (capping at 4 decimal places).
4. `hex` and `setHex` handle translation between the engine's `Color` object and CSS-style hex strings, preserving the original alpha channel during updates.

## Changing it
### Adding a new UI property
1. Define the property in the relevant class in the game engine (not in this file).
2. Locate the corresponding key in `UI_SECTIONS` for the component type (e.g., `UiPanel`).
3. Add a new builder call (e.g., `num('propertyKey', 1)`) to the `fields` array of the appropriate `UiSection`.
4. Ensure the label key `label.property_key` exists in your localization catalog; the code automatically derives this key from the property name.

## Contracts & pitfalls
- **Label derivation**: `label(key)` uses `snake()` transformation; properties named like `myValue` automatically produce `label.my_value`.
- **UI sections**: Adding a section title `null` renders the fields without a header; strictly formatted strings must match catalog keys.
- **Color state**: `setHex` explicitly preserves the current `color.a` (alpha) channel; ensure that the input source does not expect an alpha-included hex string (like #RRGGBBAA).
- **Rounding**: `round` is lossy; use it only for UI-facing display values, not for high-precision logic storage.

## No configuration.
