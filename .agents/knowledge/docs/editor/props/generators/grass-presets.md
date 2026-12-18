# GrassPresets (`editor/props/generators/grass-presets.ts`)

This file provides static methods to convert engine-defined `GrassKind` types into a standardized `GrassRecipe` structure used for terrain generation props.

## Look here to
- Convert an existing `GrassKind` from the engine into a `GrassRecipe`.
- Find the logic that calculates the `width` property of a `GrassRecipe` based on `GrassKind` dimensions.
- Change how default values are applied when a `GrassKind` property is missing in `GrassPresets.fromKind`.
- Modify the color conversion from RGB tuple to hexadecimal string within `GrassPresets.hex`.

## Not here
- The definition of `GrassKind` itself, which is imported from `omega-game-engine`.
- The definition of `GrassRecipe` or `DEFAULT_GRASS_RECIPE`, which are imported from `../prop-types`.

## How it works
### Converting GrassKind to GrassRecipe
1. Call `GrassPresets.fromKind(kind: GrassKind)` with an engine grass kind.
2. The method extracts properties from the `kind.tuft` object, falling back to `DEFAULT_GRASS_RECIPE` if the specific property is nullish.
3. The `width` is calculated as `(kind.width / kind.height) * 100`, rounded to two decimal places, unless `kind.height` is zero, in which case `d.width` is used.
4. Colors (`kind.color` and `kind.tipColor`) are converted from RGB tuples to hex strings using `GrassPresets.hex()`.
5. The resulting object conforms to `GrassRecipe`.

### Hex Color Conversion
1. Call `GrassPresets.hex(c: [number, number, number])` with an RGB tuple.
2. Each component of the tuple is clamped between 0 and 1, scaled to 0-255, rounded, and converted to a two-digit hexadecimal string.
3. These hex strings are joined to form the final hex color string prefixed with '#'.

## Changing it
### Adjusting Width Calculation for GrassRecipe
1. Modify the calculation within `GrassPresets.fromKind` for the `width` property.
2. Ensure the fallback logic (`d.width`) is appropriate for the intended edge case (zero height).

### Changing Default Recipe Fallbacks
1. Modify the `DEFAULT_GRASS_RECIPE` structure in `../prop-types` if the defaults need to change.
2. Update the nullish coalescing operators (`??`) inside `GrassPresets.fromKind` to use a different default source if necessary.

## Contracts & pitfalls
- `GrassPresets.fromKind` assumes `kind.color` and `kind.tipColor` are valid RGB tuples `[number, number, number]`.
- The `width` calculation relies on `kind.height` being non-zero for the primary calculation; otherwise, it defaults to `d.width`.
- `GrassPresets.hex` clamps input values between 0 and 1 before scaling to 255; inputs outside this range will be clipped.

## Configuration
No configuration.
