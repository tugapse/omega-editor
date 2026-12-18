# QualityValue (`src/editor/quality/quality-value.ts`)

This file provides static utility methods for rounding floating-point numbers and performing approximate comparisons between values.

## Look here to
- How to ensure two quality metrics are considered equal despite minor floating-point differences?
- Where is the standard method for rounding a quality score to three decimal places?
- What is the mechanism for comparing two values when one or both might be numbers?

## Not here
- Logic for calculating the quality score itself.
- Definitions of what constitutes a "quality value" in the system.

## How it works
### Rounding a number
1. Call `QualityValue.round(v)` with the input number `v`.
2. The function multiplies `v` by 1000, rounds the result using `Math.round()`, and then divides by 1000, returning the rounded number.

### Comparing two values
1. Call `QualityValue.same(a, b)` with the two values.
2. Check if both `a` and `b` are of type `number`.
3. If both are numbers, return true if the absolute difference between `a` and `b` is less than $1 \times 10^{-6}$.
4. Otherwise, return the result of strict equality check (`a === b`).

## Changing it
### Adjusting floating-point tolerance
1. Modify the threshold in `QualityValue.same` from `1e-6` to the desired precision.
2. No other files are required to change for this specific adjustment.

### Changing rounding precision
1. Modify the multiplier and divisor in `QualityValue.round` (currently 1000) to change the number of decimal places.
2. No other files are required to change for this specific adjustment.

## Contracts & pitfalls
- `QualityValue.same` relies on a tolerance of $1 \times 10^{-6}$ for numeric comparisons; changing this affects all downstream quality checks.
- `QualityValue.round` strictly rounds to three decimal places; inputs outside the expected numeric range will behave according to standard JavaScript number arithmetic.

## Configuration
No configuration.
