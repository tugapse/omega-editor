# Transform Inspector Utilities (`editor/inspectors/transform-inspector/transform-inspector.utils.ts`)

This file defines constants and utility functions for structuring and formatting transform data within the inspector panel.

## Look here to
- define the order of transform properties displayed in the inspector
- find the list of axes supported for transformation (x, y, z)
- implement custom formatting logic for displaying floating-point transform values

## Not here
- The primary logic for how the transform inspector operates or renders
- Definitions for the transform data structures themselves

## How it works
### Defining Transform Row Order
The `TransformRow` enum establishes the fixed order: Position (0), Rotation (1), and Scale (2). The `TRANSFORM_ROWS` array maps these enum values to display labels using `labelKey` strings.

### Formatting Axis Value
The `formatAxisValue` function takes a number and an optional `decimals` count, rounds it, and ensures that negative zero (`-0`) is displayed as `'0'` for consistent field representation.

## Changing it
### Reordering Transform Fields
1. Modify the `TransformRow` enum values if the order needs to change fundamentally.
2. Update the `TRANSFORM_ROWS` array to reflect the new order and associated `labelKey`s.

### Changing Decimal Precision
1. Modify the default `decimals` argument in the `formatAxisValue` function signature.
2. Update any calls to `formatAxisValue` that rely on the default precision.

## Contracts & pitfalls
- `formatAxisValue` assumes standard JavaScript `number` types for input; non-finite numbers are returned as strings.
- The order defined in `TRANSFORM_ROWS` dictates the visual sequence in the inspector.

## Configuration
No configuration.
