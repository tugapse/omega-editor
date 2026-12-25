# UiFields (`src/editor/inspectors/ui-inspector/ui-fields.ts`)

This file defines the structure and factory functions for various UI inspector fields and provides utility methods for handling color and number parsing within the inspector context.

## Look here to
- determine the correct field type (e.g., `UiNumberField`, `UiChoiceField`) for a specific inspector setting.
- find the pre-configured sets of fields for standard UI components like `UiCanvas` or `UiText`.
- understand how to construct a custom `UiSection` containing various field types.
- implement logic to parse user text input into a numeric value, respecting minimum bounds.
- convert an `omega-game-engine` `Color` object into a hexadecimal string representation.

## Not here
- The definition or logic for the `omega-game-engine` `Color` type itself.
- The actual rendering or display logic of the UI elements based on these field definitions.
- The logic for how settings keys like `info.interactable` are resolved or used by the engine.

## How it works
### Defining Field Structures
1. The file defines several interfaces (`UiNumberField`, `UiSliderField`, etc.) extending `FieldBase` to structure different types of inspector controls.
2. Factory functions (`num`, `slide`, `choice`, etc.) are used to instantiate these field structures using specific keys and configurations.
3. `UiSection` structures are built by grouping `UiField` arrays under a `title` (which can be null).
4. Predefined sections like `CONTROL`, `textLook`, and `TEXT_EFFECTS` are constructed using these factories to provide reusable UI configurations.
5. The `UI_SECTIONS` export maps component names (e.g., `UiCanvas`) to an array of `UiSection` definitions.

### Utility Operations
1. The `UiFields.round` static method takes an unknown value and returns a number, rounding it to two decimal places if it is a finite number.
2. The `UiFields.hex` static method takes a `Color` object and returns its hexadecimal string representation.
3. The `UiFields.setHex` static method parses a hex string and updates the color components (R, G, B) of a given `Color` object while preserving its alpha channel.
4. The `UiFields.parse` static method attempts to convert a trimmed string to a number; if successful and finite, it returns the value clamped by the provided minimum; otherwise, it returns `null`.

## Changing it
### Modifying a specific component's inspector fields
1. Locate the component name in `UI_SECTIONS` (e.g., `UiImage`).
2. Identify the specific `UiSection` array within that component's definition that needs modification.
3. Replace or modify the field definitions within that section using the factory functions (e.g., change `choice('fit', [...])` to use a different set of options).

### Adding a new field type to the inspector
1. Define a new interface extending `FieldBase` to describe the new field's properties.
2. Create a corresponding factory function (similar to `num` or `slide`) that constructs this new field type.
3. Register this new field type within the relevant `UiSection` definitions in `UI_SECTIONS`.

## Contracts & pitfalls
- Field definitions rely on keys (e.g., 'info.mode') which are assumed to be resolvable by the engine context.
- `UiFields.parse` assumes that if `text.trim()` is empty, the result should be `NaN` before clamping, leading to a `null` return if no minimum is specified or if the input is non-numeric.
- `UiFields.setHex` assumes the input hex string starts with `#` and is a valid 6-digit hex code for the RGB components.
- The `parts` array in `UiGroupField` dictates which internal values (like 'x', 'y') are exposed for that group.

## Configuration
No configuration.
