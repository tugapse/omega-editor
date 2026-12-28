# Gradient Field Utilities (`src/editor/shared/gradient-field/gradient.ts`)

This file provides utilities for serializing, deserializing, and evaluating color gradients, representing them as arrays of numbers for storage and as `GradientStop` structures for computation.

## Look here to
- Convert stored number arrays back into a structured list of gradient stops.
- Generate the CSS string representation of a gradient from a list of stops.
- Determine the color at a specific position `t` within a gradient.
- Find the maximum number of stops supported by the gradient representation.

## Not here
- The definition of a `GradientStop` structure itself (it is exported).
- The logic for how the gradient is used in the editor UI (only the CSS output is provided).

## How it works
### Converting numbers to stops
1. `gradientStops` iterates over the input `values` array in chunks of `GRADIENT_STRIDE` (5).
2. For each chunk, it extracts the stop position (`at`) and RGBA color, clamping values between 0 and 1.
3. It stops if `GRADIENT_MAX_STOPS` is reached or the input array runs out of data.
4. If no stops are generated, it returns `DEFAULT_GRADIENT` converted to stops.
5. The resulting stops are sorted by their `at` position.

### Converting stops to numbers
1. `gradientValues` first sorts the input `stops` by `at`.
2. It truncates the list to `GRADIENT_MAX_STOPS`.
3. It flattens the sorted stops into a single array of numbers: `[at, r, g, b, a, at, r, g, b, a, ...]`.
4. All values are clamped to [0, 1] during this process.

### Evaluating color at a position
1. `gradientAt` initializes the color to the first stop's color.
2. It iterates through subsequent stops, calculating the interpolation factor `k` between the previous stop (`a`) and the current stop (`b`).
3. If `steps` is true, `k` is 1 if `t` is at or past `b.at`, otherwise 0.
4. If `steps` is false, `k` is the linear interpolation factor between `a.at` and `b.at`.
5. The color is updated by linearly interpolating between the current color and the next stop's color using `k`.

### Generating CSS string
1. `gradientCss` maps each `GradientStop` to an RGBA string, rounding the RGB components to 0-255.
2. If `steps` is false, it generates a standard CSS linear gradient using the stop positions.
3. If `steps` is true, it generates a stepped gradient by creating two entries per stop, defining the color at the start and end of the step interval.

## Changing it
### Increasing the maximum number of gradient stops
1. Change the value of `GRADIENT_MAX_STOPS` constant.
2. Review `gradientStops` to ensure the loop condition correctly handles the new maximum.
3. Review `gradientValues` to ensure the `.slice(0, GRADIENT_MAX_STOPS)` correctly truncates the output.

### Changing the default gradient color
1. Modify the `DEFAULT_GRADIENT` array definition.
2. Ensure the structure (10 elements: 5 for black, 5 for white) matches the expected format.

## Contracts & pitfalls
- `gradientStops` relies on `GRADIENT_STRIDE` (5) being correct for the RGBA structure.
- `gradientAt` assumes `stops` is not empty; it uses `stops[0]!` and relies on the fallback in `gradientStops` to prevent this.
- `gradientAt` uses `Math.max(b.at - a.at, 1e-5)` to prevent division by zero when calculating the interpolation factor `k`.
- `gradientCss` requires the input stops to be sorted by `at` for correct CSS output, although `gradientValues` ensures this before conversion.

## Configuration
No configuration.
