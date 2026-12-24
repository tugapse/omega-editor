# HexColor (`src/runtime/hex-color.ts`)

This class provides static utility methods for converting between RGB color values represented as a `Triple` (normalized 0-1 floats) and their hexadecimal string representation (`#rrggbb`).

## Look here to
- convert a normalized RGB Triple to its hex string format
- parse a hex color string into its normalized RGB Triple components
- understand the internal representation of color values used in the system

## Not here
- definitions for `Triple`: defined in `./setting-values`.
- logic for color usage or application: handled by calling components.

## How it works
### Converting Triple to Hex
1. `HexColor.from(color: Readonly<Triple>)` takes a `Triple` (an array of three floats between 0 and 1).
2. It maps each component `c` by multiplying by 255, rounding to the nearest integer, converting to base 16 string, and padding to two characters.
3. These resulting hex strings are joined together, prefixed with '#', and returned.

### Reading Hex to Triple
1. `HexColor.read(hex: string)` takes a hex string (expected format `#rrggbb`).
2. It uses a helper function `part(i)` to extract two characters starting at index `1 + i * 2` from the hex string.
3. It parses these two characters as base 16, converts the integer to a float by dividing by 255, and returns the three resulting floats in a `Triple`.

## Changing it
### Changing the conversion precision
1. Modify the rounding logic within `HexColor.from` to change how floats are mapped to integers.
2. Verify that the output format remains strictly `#rrggbb`.

### Changing the input/output format
1. Modify `HexColor.read` to handle different input hex string formats (e.g., 3-digit shorthand).
2. Update documentation or calling code if the expected input format changes.

## Contracts & pitfalls
- Input to `HexColor.from` must be a `Readonly<Triple>` where elements are between 0 and 1.
- Input to `HexColor.read` must be a string starting with '#' followed by exactly six hexadecimal characters.
- The conversion relies on `Math.round` for precision; floating-point inaccuracies in the input `Triple` will result in the nearest integer color value.

## Configuration
No configuration.
