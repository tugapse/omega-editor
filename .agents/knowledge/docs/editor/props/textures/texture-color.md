# TextureColor (`editor/props/textures/texture-color.ts`)

This file provides utility methods for parsing hexadecimal color strings into RGB numerical tuples for generated textures.

## Look here to
- How to convert a hex string like "#rrggbb" into RGB components?
- What happens if an invalid hex string is passed to `TextureColor.parse`?
- Where is the logic for converting hex to 0-255 RGB values located?

## Not here
- Logic for applying these colors to actual texture rendering pipelines.
- Definitions of texture objects or their usage context.

## How it works
### Parsing a Hex Color
1. The `TextureColor.parse` static method accepts a `hex` string.
2. It attempts to match the pattern /^#?([0-9a-f]{6})$/i against the trimmed input.
3. If no match is found, it returns the fallback grey color: `[128, 128, 128]`.
4. If a match is found, the captured hex value is parsed as an integer (`n`).
5. The RGB components are extracted from `n` using bitwise shifts and masking: Red is `(n >> 16) & 255`, Green is `(n >> 8) & 255`, and Blue is `n & 255`.

## Changing it
### Changing the fallback color for invalid input
1. Modify the return value in `TextureColor.parse` when `!m` is true to use a different default RGB tuple.

## Contracts & pitfalls
- Input strings must be checked against the regex pattern for valid hex format.
- If the input string does not match the expected format, the function deterministically returns `[128, 128, 128]`.

## Configuration
No configuration.
