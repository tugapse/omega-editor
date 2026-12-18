# HexColor (`shared/hex-color.ts`)

This file provides static utility methods for converting between normalized RGB color arrays (0-1) and standard CSS hexadecimal color strings.

## Look here to
- Convert a normalized RGB array to a hex string.
- Convert a hex string to a normalized RGB array.
- Ensure color component values are clamped between 0 and 1 during conversion.

## Not here
- Color manipulation logic for specific UI elements or rendering pipelines.
- Definitions of color palettes or themes.

## How it works
### Converting RGB to Hex
1. Call `HexColor.from(c)` with a normalized RGB array `c`.
2. Each component `v` in `c` is clamped between 0 and 1 using `Math.min(Math.max(v, 0), 1)`.
3. The clamped value is scaled by 255 and rounded to the nearest integer.
4. The integer is converted to a two-digit hexadecimal string, padded with a leading zero if necessary.
5. These three hex components are joined and prefixed with '#'.

### Converting Hex to RGB
1. Call `HexColor.toRgb(h)` with a hex string `h`.
2. The method attempts to parse three two-character substrings from `h` as base-16 integers.
3. Each parsed integer is divided by 255 to normalize the component to the range [0, 1].

## Changing it
### Adjusting Hex Conversion Logic
1. Modify the slicing logic within `HexColor.toRgb` if the input hex format changes.
2. Verify that the division by 255 correctly normalizes the resulting components.

## Contracts & pitfalls
- Input to `HexColor.from` must be an array of exactly three numbers representing [R, G, B].
- Input to `HexColor.toRgb` must be a valid hex string starting with '#', containing 6 hex digits.
- `HexColor.from` automatically clamps input values to [0, 1] before conversion.

## Configuration
No configuration.
