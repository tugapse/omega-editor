# GrassTexture (`src/editor/props/textures/grass-texture.ts`)

This file is responsible for generating the pixel data for the grass blade texture based on provided recipe colors and a seed.

## Look here to
- change the parameters used in `GrassTexture.draw` (width, height, or recipe inputs)
- modify how the color blending occurs between the base and tip colors in `GrassTexture.draw`
- adjust the calculation for the central vein or the faint streaks in `GrassTexture.draw`
- change the interpolation logic used in `GrassTexture.smooth`

## Not here
- The definition of `GrassRecipe` structure: defined in `../prop-types`.
- The implementation of color parsing: handled by `TextureColor.parse`.
- The noise generation logic: handled by `TextureNoise.tile`.

## How it works
### Generating the grass blade texture
1. `GrassTexture.draw` is called with a `recipe`, `seed`, and optional dimensions (`width`, `height`).
2. It initializes a `Uint8ClampedArray` for the pixels.
3. It parses the base and tip colors using `TextureColor.parse`.
4. It iterates over height (`y`) and width (`x`).
5. Inside the loop, it calculates blending factors: `v` (normalized height), `foot` (based on `recipe.tipShade` and `GrassTexture.smooth`), and `toTip` (based on `recipe.tipAmount` and `GrassTexture.smooth`).
6. It calculates texture modifiers: `vein` (based on horizontal position `u`) and `streak` (using `TextureNoise.tile`).
7. For each pixel, it calculates the final color by linearly interpolating between `base` and `tip` (scaled by `toTip`), then multiplies by `foot`, `vein`, and `streak`.
8. The alpha channel is set to 255.
9. The resulting pixel data is returned wrapped in a `{ pixels, width, height }` object.

## Changing it
### Adjusting texture dimensions
1. Modify the default values for `width` and `height` in the signature of `GrassTexture.draw`.
2. Ensure any calling code that relies on the default dimensions is updated if the change affects expected output size.

### Modifying color blending curves
1. Adjust the constants used in the calculation of `foot` or `toTip` within `GrassTexture.draw` (e.g., `0.55` or `0.45`).
2. If the curve needs to be more complex, modify the `GrassTexture.smooth` helper function.

## Contracts & pitfalls
- The `GrassTexture.smooth` function relies on the input `x` being within the range defined by `a` and `b` for predictable results; values outside this range are clamped to 0 or 1.
- The texture generation assumes `recipe.color` and `recipe.tipColor` are valid inputs parsable by `TextureColor.parse`.
- The final pixel values are calculated by multiplication, meaning values can easily drop to zero if any factor (`foot`, `vein`, `streak`) is zero.

## Configuration
No configuration.
