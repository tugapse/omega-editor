# Color Hex Utility (`src/editor/shared/color-hex.ts`)

This file provides utility functions for converting between sRGB vector color representations (arrays of numbers) and standard CSS hexadecimal color strings.

## Look here to
- convert an array of RGB numbers (vec4) into a CSS hex string
- convert a CSS hex string into an sRGB vector color array, allowing alpha input
- ensure color conversion handles input values correctly (clamping/rounding)

## Not here
- Color palette definitions or usage within the editor UI ([editor/ui/palette.md]).
- Logic for applying colors to specific editor elements ([editor/core/editor.md]).

## How it works
### colorToHex flow
1. `colorToHex` takes a `readonly number[]` (assumed to be RGB components).
2. It maps over indices 0, 1, and 2.
3. For each component, it clamps the value between 0 and 1, rounds it, multiplies by 255, converts to base 16, and pads to two characters.
4. These resulting hex strings are joined and prefixed with '#'.

### hexToColor flow
1. `hexToColor` takes a `hex` string and an optional `alpha` (defaulting to 1).
2. It removes the '#' prefix and parses the remaining string as a base-16 integer (`n`). If parsing fails, `n` defaults to 0.
3. It extracts the R, G, and B components from `n` using bitwise shifts and masking, dividing by 255 to normalize them to the 0-1 range.
4. It returns an array containing the normalized R, G, B, and the provided alpha value.

## Changing it
### Modifying colorToHex rounding or clamping
1. Adjust the `Math.round()` or the `Math.min(Math.max(..., 0), 1)` logic within `colorToHex` to change how out-of-range or floating-point input values are handled.

### Changing hexToColor parsing behavior
1. Modify the parsing logic in `hexToColor` if different error handling or default values are required when the input `hex` string is invalid.

## Contracts & pitfalls
- `colorToHex` assumes the input array has at least three elements for R, G, and B components. If `numbers[i]` is undefined, it defaults to 0.
- `hexToColor` relies on the input `hex` string being a valid 6-digit hex code (prefixed with '#'). Invalid input results in a default color of [0, 0, 0, alpha].
- The output of `hexToColor` always includes an alpha component, even if the input hex string does not implicitly define one.

## Configuration
No configuration.
