# Value Format (`editor/shader-graph/properties/value-format.ts`)

This file provides utility functions for converting between numerical representations (like vectors) and string formats suitable for display or serialization within shader graph properties.

## Look here to
- change how a single number array is formatted into a display string
- modify the conversion logic from a CSS color string to an sRGB vec4
- adjust the precision used when rounding numbers for display in `formatValue`
- implement a new color conversion utility if needed

## Not here
- Shader graph node definitions or graph structure: These are handled elsewhere in the editor.
- Input/output definitions for shader properties: These are defined in other property files.

## How it works
### Formatting numbers
1. `formatValue` takes an array of numbers.
2. Each number is rounded to three decimal places (`Math.round(n * 1000) / 1000`).
3. If the resulting array has one element, it returns that element as a string.
4. Otherwise, it joins the elements into a parenthesized string, e.g., `(x, y, z)`.

### Color to Hex conversion
1. `colorToHex` takes an array of three numbers (representing RGB components, assumed to be 0-1).
2. It maps over indices 0, 1, and 2.
3. Each component is clamped between 0 and 1, scaled by 255, rounded, and converted to a two-digit hexadecimal string, padded with '0'.
4. These hex strings are concatenated and prefixed with '#'.

### Hex to Color conversion
1. `hexToColor` takes a hex string (e.g., "#rrggbb") and an optional alpha value (defaulting to 1).
2. The '#' is removed, and the remaining string is parsed as a base-16 integer (`n`).
3. The integer is bit-shifted and masked to extract the R, G, and B components.
4. Each component is normalized back to the 0-1 range.
5. The function returns an array containing [R, G, B, Alpha].

## Changing it
### Adjusting number precision in `formatValue`
1. Modify the multiplier in `formatValue` from `1000` to the desired precision factor (e.g., `100` for two decimal places).
2. Verify that the resulting string formatting logic correctly handles single-element vs. multi-element arrays.

### Changing color component extraction in `hexToColor`
1. Modify the bit-shifting logic within `hexToColor` if the input hex format changes (e.g., if it needs to support 8-digit hex codes).
2. Ensure the alpha parameter handling remains consistent with the expected output structure.

## Contracts & pitfalls
- `colorToHex` assumes the input `numbers` array contains at least three elements corresponding to R, G, and B, or it defaults to 0 if an element is missing (`numbers[i] ?? 0`).
- `hexToColor` expects the input `hex` string to be in standard `#rrggbb` format, or it defaults to `[0, 0, 0, alpha]` if parsing fails.
- `formatValue` returns an empty string if the input array is empty.

## Configuration
No configuration.
