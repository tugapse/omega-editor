# Gradient Model (`editor/shader-graph/model/gradient.ts`)

This file defines the structure and utility functions for representing and calculating colour gradients, handling conversion between internal number arrays and structured `GradientStop` objects.

## Look here to
- convert a flat array of numbers into structured `GradientStop` objects
- generate the CSS string representation of a gradient from stops
- calculate the interpolated colour at a specific position `t` within a gradient
- determine the maximum number of stops supported by a gradient representation
- find the default gradient values used when no stops are provided

## Not here
- The definition of `GradientStop` structure: defined in this file.
- The implementation of the shader computation logic: this file provides the interface (`gradientAt`), but the actual shader execution context is external.

## How it works
### Converting values to stops
1. `gradientStops` iterates over the input `values` in chunks of `GRADIENT_STRIDE` (5).
2. Each chunk is parsed into an `at` position and an RGBA color, applying `clamp01` to all components.
3. Stops are collected, and if no stops are found, `DEFAULT_GRADIENT` is used.
4. The resulting stops are sorted by their `at` position before being returned.

### Converting stops to values
1. `gradientValues` takes the input `stops` and sorts them by `at` position.
2. It slices the list to ensure no more than `GRADIENT_MAX_STOPS` are used.
3. It flattens the stops into a single array of numbers, applying `clamp01` to the position and color components.

### Calculating colour at position
1. `gradientAt` initializes the `color` with the first stop's color.
2. It iterates from the second stop (`i = 1`) onwards.
3. For each pair of adjacent stops, it calculates the interpolation factor `k` (either linear or binary based on the `steps` flag).
4. The current `color` is linearly interpolated towards the next stop's color using `k`.

### Generating CSS string
1. `gradientCss` maps each `GradientStop` to an RGBA string, rounding components to 0-255.
2. If `steps` is true, it generates two entries per stop (one for the start, one for the end of the segment).
3. Otherwise, it generates one entry per stop.
4. These parts are joined into a `linear-gradient(to right, ...)` string.

## Changing it
### Adjusting the maximum number of gradient stops
1. Change the value of `GRADIENT_MAX_STOPS`.
2. Verify `gradientValues` correctly truncates the input stops to this new limit.
3. Verify `gradientStops` correctly stops processing input values when this limit is reached.

### Modifying the default gradient
1. Change the values within the `DEFAULT_GRADIENT` constant.
2. Test `gradientStops` with an empty input array to ensure the new default is correctly returned.

## Contracts & pitfalls
- `gradientStops` assumes input `values` are ordered such that sequential chunks represent increasing positions, though it sorts the output.
- `gradientAt` relies on `stops[0]` existing; if an empty array is passed, it will throw an error unless handled upstream.
- `gradientAt` uses a small epsilon (`1e-5`) to prevent division by zero when calculating interpolation factor `k` if two adjacent stops share the same position.
- `gradientCss` relies on `stops[i + 1]` existing when `steps` is true; the nullish coalescing operator (`?? 1`) provides a fallback for the end position.

## Configuration
No configuration.
