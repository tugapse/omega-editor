# Value Format (`editor/shader-graph/properties/value-format.ts`)

This file provides a utility function to format an array of numbers into a string representation suitable for display on a shader graph node.

## Look here to
- how to format an array of numbers into a string for a shader node
- what the `formatValue` function expects as input
- how to ensure numbers are rounded to three decimal places during formatting

## Not here
- The definition or usage of shader graph nodes themselves
- The logic for processing or displaying the resulting string in the UI

## How it works
### Formatting a number array
1. The `formatValue` function takes a `readonly number[]` as input.
2. Each number in the input array is mapped to a string, rounded to three decimal places (by multiplying by 1000, rounding, and dividing by 1000).
3. If the resulting array of strings has only one element, that single string is returned.
4. Otherwise, if the array is not empty, the strings are joined with ", " and enclosed in parentheses `()`, which is then returned.
5. If the input array is empty, an empty string `''` is returned.

## Changing it
### Adjusting rounding precision
1. Modify the multiplication factor within `formatValue` to change the decimal precision (e.g., change `1000` to `100` for two decimal places).
2. Verify that the resulting string format (single value vs. parenthesized tuple) remains correct for the new precision.

## Contracts & pitfalls
- The input `numbers` array must contain only finite numbers for predictable output.
- The function assumes that if the input array is empty, an empty string is the desired representation.

## Configuration
No configuration.
