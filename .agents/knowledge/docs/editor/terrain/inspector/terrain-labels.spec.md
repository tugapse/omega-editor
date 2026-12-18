# terrain-labels.spec.ts (`editor/terrain/inspector/terrain-labels.spec.ts`)

This file contains unit tests verifying the color conversion utilities within the terrain inspector, specifically testing the RGB tuple to hexadecimal string conversion and the reverse parsing process.

## Look here to
- verify how `HexColor.from()` handles RGB values outside the [0, 1] range
- confirm that `HexColor.toRgb()` correctly parses a hex string back to normalized RGB
- test the boundary conditions for color conversion functions

## Not here
- The implementation details of the color conversion logic itself; this is a test suite.
- Logic for terrain inspection beyond color representation.

## How it works
### Testing Hex Conversion and Clamping
1. Execution starts within the `describe('terrain-inspector.utils', ...)` block.
2. The `it('converts RGB 0..1 tuples to hex strings and clamps out-of-range values', ...)` test calls `HexColor.from()` with various inputs ([0, 0, 0], [1, 1, 1], [1.5, -0.5, 0.5]).
3. Assertions verify that the output hex string matches the expected value, confirming clamping behavior for out-of-range inputs.
### Testing Hex Parsing
1. The `it('parses hex strings back into RGB 0..1 tuples', ...)` test calls `HexColor.toRgb('#ff0080')`.
2. Assertions verify that the resulting RGB tuple components are numerically close to the expected normalized values.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The tests assume that `HexColor.from()` correctly clamps input values to the [0, 1] range before conversion.
- The tests rely on `HexColor.toRgb()` producing results accurate to 3 decimal places.

## Configuration
No configuration.
