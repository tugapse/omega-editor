# SettingField Definitions (`src/editor/inspectors/settings/setting-fields.ts`)

This file defines the structure of various configuration fields (number, color, choice, etc.) used within an inspector panel and provides utility functions to read and write these settings against a `SettingsTarget`.

## Look here to
- How do I define a field that represents a number with a specific unit (like 'km' or '%')?
- What is the flow for converting a stored numeric value back into a displayable string (e.g., percentage or time)?
- Where can I find the utility functions to safely parse user input strings into numbers?
- How do I map a string value back to a specific `SettingOption` within a `SettingChoice`?
- What are the constraints for defining a `SettingField` that only appears in certain inspector modes?

## Not here
- The definition of `SettingsTarget` or its methods (`has`, `get`, `set`, `setColor`): defined in `./settings-target`.
- The `Color` type definition: imported from `omega-game-engine`.
- The structure of the inspector itself: implied by the usage of `SettingsTarget`.

## How it works
### Filtering fields for a specific context
1. `SettingFields.of` takes a list of `fields`, a `target`, and an optional `mode`.
2. It filters the fields based on three conditions: the field must either have no `modes` or include the specified `mode`; the `target` must possess the field's `at` key; and the field's `when` predicate (if present) must return true for the `target`.

### Reading a numeric setting
1. `SettingFields.number` retrieves the value associated with the field's `at` key from the `target` using `target.get()`.
2. It explicitly casts the result to `Number`.

### Parsing typed input
1. `SettingFields.parse` checks if the input `typed` string is empty; if so, it returns `NaN`.
2. It attempts to convert the string to a `Number`.
3. It returns the finite number if it is greater than or equal to the provided `min` value; otherwise, it returns `null`.

### Converting a number to display text
1. `SettingFields.text` first calls `SettingFields.number` to retrieve the raw numeric value.
2. It checks the `field.unit`: if it is '%', it rounds the value to the nearest whole number and appends '%'.
3. If the unit is 'h', it calculates minutes, ensuring it wraps within 1440 minutes, and formats it as HH:MM.
4. Otherwise, it determines the correct decimal precision based on `field.step` and formats the number, appending the unit if it is 'm', 'km', or 'px'.

### Converting color to hex string
1. `SettingFields.hex` retrieves the `Color` object from the `target` using `target.get(field.at)`.
2. It maps the R, G, and B components (which are expected to be between 0 and 1) to 0-255 integers, converts them to two-digit hexadecimal strings, and joins them with '#'.

### Setting hex string to color
1. `SettingFields.setHex` parses the input hex string (stripping the leading '#') into an integer `n`.
2. It checks if `n` is finite.
3. If valid, it calculates the normalized R, G, and B components from the integer using bitwise shifts and division by 255, and calls `target.setColor()`.

## Changing it
### Modifying how a specific field type is constructed
1. Use the factory functions (`number`, `amount`, `choice`, etc.) to create the field instance.
2. If you need to change the default behavior of a specific field type (e.g., how `SettingNumber` handles its label), modify the corresponding factory function in this file.
3. Ensure any consuming code that relies on the structure of the returned `SettingField` remains compatible.

### Altering the logic for displaying numeric values
1. Modify `SettingFields.text` to change how units are formatted (e.g., changing the time display logic for 'h').
2. If the change affects how the value is retrieved, also check `SettingFields.number` to ensure the input retrieval remains correct.

## Contracts & pitfalls
- The `SettingFields.text` function assumes that if `field.unit` is 'h', the value retrieved by `SettingFields.number` is in hours.
- `SettingFields.hex` assumes the `Color` object retrieved from `target.get(field.at)` adheres to the `omega-game-engine` `Color` structure (having `r`, `g`, `b` properties).
- `SettingFields.setHex` relies on the input `hex` string starting with '#' and containing valid hexadecimal characters for the first 6 digits.
- The `choice` factory function handles two input types for `options`: a pre-computed array of `[value, name]` tuples, or a function that accepts `SettingsTarget`. If the latter is provided, the function is used; otherwise, it is mapped to a fixed array.

## Configuration
No configuration.
