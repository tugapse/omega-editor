# Transform Inspector Utilities Spec (`editor/inspectors/transform-inspector/transform-inspector.utils.spec.ts`)

This file contains unit tests for the `formatAxisValue` utility function, ensuring correct numerical formatting for axis values.

## Look here to
- verify the rounding behavior of `formatAxisValue` for long floating-point numbers
- confirm that `formatAxisValue` correctly removes unnecessary trailing zeros
- check how `formatAxisValue` handles negative zero inputs
- test the functionality of passing a custom precision argument to `formatAxisValue`

## Not here
- The implementation details of `formatAxisValue`: found in [editor/inspectors/transform-inspector/transform-inspector.utils.md](/editor/inspectors/transform-inspector/transform-inspector.utils.md).

## How it works
### Testing `formatAxisValue`
1. The test suite executes `describe('formatAxisValue', ...)` to group related tests.
2. Each `it(...)` block calls `formatAxisValue` with specific inputs (e.g., `-363.80194091796875` or `1.23456` with precision 1).
3. The expected output is asserted using `expect(...).toBe(...)` against the actual return value of `formatAxisValue`.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The function `formatAxisValue` must adhere to the specific rounding, zero-dropping, and precision rules demonstrated in these tests.
- The test suite relies on the existence and correct behavior of `formatAxisValue` imported from './transform-inspector.utils'.

## Configuration
No configuration.
