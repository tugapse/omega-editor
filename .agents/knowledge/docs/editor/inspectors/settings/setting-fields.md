# SettingFields (`src/editor/inspectors/settings/setting-fields.ts`)

This file defines the structure for various types of configurable settings (like number, color, choice) and provides utility methods for reading and writing these settings against a `SettingsTarget`.

## Look here to
- How do I define a new type of setting field (e.g., a new kind)?
- Where is the logic to convert a raw value from `SettingsTarget` into a displayable string for a number field?
- How should I handle parsing user input (string) into a valid number for a setting?
- Which functions are responsible for filtering settings based on the current inspector mode or target state?

## Not here
- The definition of `SettingsTarget` or its methods (`target.get`, `target.set`, `target.setColor`).
- The definition of `Color` from `omega-game-engine`.
- The structure of a `SettingSection` beyond its definition here.

## How it works
### Filtering available fields
1. Call `SettingFields.of(fields, target, mode)`: This filters the input `fields` array, keeping only fields where:
    a. The field has no `modes` defined, or its `modes` array includes the provided `mode`.
    b. The `target` object possesses the setting key specified by `f.at`.
    c. The field has no `when` predicate, or the `f.when(target)` returns true.

### Reading a number value
1. Call `SettingFields.number(target, field)`: This retrieves the value associated with `field.at` from the `target` and explicitly casts/converts it to a `number`.

### Parsing typed input
1. Call `SettingFields.parse(typed, min)`: This takes a string input, trims it, attempts to convert it to a `Number`. If the result is finite, it returns the value clamped by `min`; otherwise, it returns `null`.

### Setting a choice value
1. Call `SettingFields.choose(target, field, value)`: This finds the `SettingOption` within the field's options that matches the input `value` (as a string). If found, it calls `target.set(field.at, option.value)` to update the target.

### Formatting a number for display
1. Call `SettingFields.text(target, field)`: This first reads the raw number using `SettingFields.number`. It then applies formatting based on `field.unit`:
    a. If `field.unit` is '%', it returns the value rounded to the nearest integer followed by '%'.
    b. If `field.unit` is 'h', it calculates minutes and returns a "HH:MM" string.
    c. Otherwise, it determines the appropriate decimal precision based on `field.step` and returns the formatted string with the unit appended.

### Converting color to hex string
1. Call `SettingFields.hex(target, field)`: It retrieves the `Color` object from the `target` using `field.at` and formats it into a `#rrggbb` hexadecimal string.

### Setting color from hex string
1. Call `SettingFields.setHex(target, field, hex)`: It parses the input `hex` string (removing the leading '#') into an integer `n`. It then extracts the R, G, B components from `n` and normalizes them (dividing by 255) before calling `target.setColor`.

## Changing it
### Adding a new field kind (e.g., 'log')
1. Define a new interface extending `SettingFieldBase` for the new kind.
2. Update the `SettingField` union type to include the new kind.
3. Implement a corresponding factory function (similar to `number`, `color`, etc.) to construct instances of the new field type.
4. Implement necessary reading/writing utilities in `SettingFields` if the new type requires specific serialization/deserialization logic (e.g., `SettingFields.log(target, field)`).

### Modifying how percentage is displayed
1. Locate `SettingFields.text(target, field)` and modify the condition checking `if (field.unit === '%')`.
2. Adjust the rounding or string concatenation logic within that block.

## Contracts & pitfalls
- `SettingFields.number` assumes that `target.get(field.at)` returns a value that can be reliably converted to a finite number.
- `SettingFields.parse` enforces that any parsed value must be greater than or equal to the provided `min` boundary.
- `SettingFields.hex` assumes the `Color` object retrieved from the target has properties `r`, `g`, and `b` that are numeric and within the expected range for color representation.
- The `choice` factory function handles two input formats for `options`: an array of `[value, name]` tuples or a function returning `SettingOption[]`. Ensure the provided function adheres to the expected signature if using the function overload.

## Configuration
No configuration.
