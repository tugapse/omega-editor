# Terrain Inspector Utilities Spec (`editor/inspectors/terrain-inspector/terrain-inspector.utils.spec.ts`)

This file contains unit tests verifying the functionality of color conversion utilities, specifically converting between RGB tuples and hexadecimal color strings.

## Look here to
- verify the clamping behavior when converting RGB tuples to hex strings
- test the accuracy of parsing hex strings back into RGB tuples
- confirm that `hex` handles out-of-range RGB values correctly

## Not here
- The implementation of the `hex` or `fromHex` functions themselves (see [editor/inspectors/terrain-inspector/terrain-inspector.utils.md](/editor/inspectors/terrain-inspector/terrain-inspector.utils.md)).

## How it works
### Running Unit Tests
1. The test suite executes the `describe('terrain-inspector.utils', ...)` block.
2. The first test case calls `hex` with various RGB inputs (e.g., `[0, 0, 0]`, `[1.5, -0.5, 0.5]`) and asserts the resulting hex string matches the expected output, confirming clamping.
3. The second test case calls `fromHex` with a hex string (e.g., `'#ff0080'`) and asserts the resulting RGB tuple components are close to the expected values, confirming parsing accuracy.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The `hex` function must correctly clamp input values outside the $[0, 1]$ range to $[0, 1]$ before conversion.
- The `fromHex` function must accurately convert hex components back to floating-point RGB values in the $[0, 1]$ range, accounting for potential rounding errors (verified by `toBeCloseTo`).

## Configuration
No configuration.
