# AxisValue.spec.ts (`editor/inspectors/transform-inspector/axis-value.spec.ts`)

This file contains unit tests for the `AxisValue.format` utility function, verifying its behavior regarding rounding, zero handling, and custom precision application.

## Look here to
- verify the rounding behavior of `AxisValue.format` for long floating-point numbers
- confirm that `AxisValue.format` correctly removes trailing zeros from the output string
- check how `AxisValue.format` handles negative zero values
- test the application of a custom precision argument within `AxisValue.format`

## Not here
- The implementation details of `AxisValue.format` itself (it is tested here).
- Logic for other `AxisValue` methods (only `format` is tested).

## How it works
### Testing `AxisValue.format`
1. The test suite executes several `it` blocks against `AxisValue.format`.
2. The first test calls `AxisValue.format` with a long float (`-363.80194091796875`) and asserts the result is rounded to three decimal places (`'-363.802'`).
3. The second test calls `AxisValue.format` with integers and floats (`1`, `2.5`) and asserts trailing zeros are dropped.
4. The third test calls `AxisValue.format` with a near-zero value (`-0.0001`) and asserts the result is `'0'`, confirming negative zero handling.
5. The fourth test calls `AxisValue.format` providing a custom precision (`1.23456`, `1`) and asserts the output respects the specified precision (`'1.2'`).

## Changing it
### Modifying rounding expectations
1. Update the input value in the 'rounds long floats to three decimals' test case.
2. Update the expected output string in the same test case.

### Changing precision handling
1. Modify the input value or the precision argument in the 'honours a custom precision' test case.
2. Adjust the expected output string accordingly.

## Contracts & pitfalls
- The tests assume `AxisValue.format` correctly implements standard floating-point rounding rules.
- The tests verify that negative zero is always represented as the string `'0'`.
- The tests confirm that trailing zeros are removed unless necessary to maintain specified precision.

## Configuration
No configuration.
