# NumberInput (`editor/project/project-settings-window/number-input.ts`)

This class provides a static method to read and sanitize a numeric value entered into an HTML input field, ensuring it respects defined minimum and maximum limits.

## Look here to
- How to enforce minimum or maximum bounds on a number input field.
- How to handle non-numeric input during a field change event.
- Where to find the logic for clamping a typed number within limits.

## Not here
- The definition of `SettingLimits`: found in [runtime/setting-values.md](/runtime/setting-values.md).
- The specific HTML element structure being targeted: relies on `event.target` being an `HTMLInputElement`.

## How it works
### Reading and Clamping Input
1. `NumberInput.read` is called with an `Event`, the `current` number value, and optional `SettingLimits` (`[min, max]`).
2. The input element's value is retrieved using `event.target as HTMLInputElement` and converted to a number using `input.valueAsNumber`.
3. If the typed value is a finite number, it is clamped between `min` and `max` using `Math.min(Math.max(typed, min), max)`.
4. If the typed value is not finite (e.g., empty or non-numeric), the original `current` value is retained.
5. The resulting `value` is written back to the input field as a string (`input.value = String(value)`).
6. The final, sanitized `value` is returned.

## Changing it
### Adjusting Input Validation Logic
1. Modify the clamping logic within `NumberInput.read` to change how `min` or `max` are applied.
2. If changing the validation logic requires new bounds, update the configuration or data structure defining `SettingLimits` in [runtime/setting-values.md](/runtime/setting-values.md).
3. Update any tests referencing `NumberInput.read` to reflect the new validation behavior.

## Contracts & pitfalls
- The `read` method assumes `event.target` is an `HTMLInputElement` capable of providing `valueAsNumber`.
- If the typed value is not finite, the method reverts to the `current` value, meaning invalid input is silently replaced by the last valid state.
- The method explicitly writes the sanitized value back to the input element's DOM value.

## Configuration
No configuration.
