# AxisValue (`editor/inspectors/transform-inspector/axis-value.ts`)

This file defines the structure for transform rows (Position, Rotation, Scale) and provides a utility class, `AxisValue`, for formatting numeric transform values for display in the inspector.

## Look here to
- How to define the order of transform rows displayed in the inspector?
- What are the standard axes ('x', 'y', 'z') used for transformations?
- How should a numeric transform value be formatted for display in a narrow field?
- Where is the logic for handling non-finite numbers during value formatting?

## Not here
- The definition of the transform inspector itself: this file only provides its data structures.
- The logic for applying transformations: this file only handles the *display* of the results.

## How it works
### Formatting a numeric value
1. Input `value` (number) and optional `decimals` (number, defaults to 3) are passed to `AxisValue.format`.
2. If `value` is not finite, `String(value)` is returned immediately.
3. `value.toFixed(decimals)` is used to round the number to the specified precision.
4. The result is converted back to a `Number` (`rounded`).
5. If `rounded` is `-0`, the string `'0'` is returned; otherwise, `String(rounded)` is returned.

## Changing it
### Adjusting the transform row order
1. Modify the `TransformRow` enum values if a new row type is needed.
2. Update the `TRANSFORM_ROWS` array to include the new row type and its corresponding `labelKey`.

### Changing the default decimal precision
1. Modify the default value in the `AxisValue.format` signature from `3` to the desired precision.

## Contracts & pitfalls
- `AxisValue.format` assumes that if a value is finite, it should be formatted to the specified `decimals` or rounded to the nearest integer if `decimals` is 0.
- The formatting logic explicitly handles `-0` by converting it to `'0'`.
- The `TRANSFORM_ROWS` array dictates the strict display order (Position -> Rotation -> Scale).

## Configuration
No configuration.
