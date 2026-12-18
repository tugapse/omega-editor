# RockTexture (`src/editor/props/textures/rock-texture.ts`)

This file is responsible for generating the pixel data for the rock texture, supporting both plain rock and rock covered in moss based on provided recipe parameters.

## Look here to
- How to generate the pixel data for a rock texture given a `RockRecipe` and `seed`.
- Where to find the constant defining the side length of a single rock tile (`ROCK_TILE`).
- How to adjust the noise functions (`fbm`, `tile`) used in texture generation.
- What parameters in `RockRecipe` control whether the moss texture is generated.

## Not here
- The definition of `RockRecipe`: found in [../prop-types.md](/src/editor/props/prop-types.md).
- The implementation of noise functions: found in [./texture-noise.ts](/src/editor/props/textures/texture-noise.ts).
- The structure of color data: found in [./texture-color.ts](/src/editor/props/textures/texture-color.ts).

## How it works
### Generating Rock Texture
1. Determine the number of tiles (`tiles`) based on `recipe.moss > 0` (1 or 2).
2. Initialize the pixel array (`pixels`) with dimensions based on `size * tiles`.
3. Parse colors (`light`, `dark`, `moss`) from the `RockRecipe`.
4. Iterate over tile coordinates (`y` from 0 to `size-1`, `x` from 0 to `size-1`).
5. Calculate texture parameters (`grain`, `speck`, `crack`) using `TextureNoise.fbm` and `TextureNoise.tile` with the provided `seed`.
6. Compute the base texture intensity `t` using a weighted combination of noise and crack values, clamping it between 0 and 1.
7. Calculate the base rock color (`rock`) by interpolating between `dark` and `light` using `t`.
8. Write the base rock color to the primary tile position using `RockTexture.write`.
9. If `tiles` is 2 (moss present):
    a. Calculate moss coverage (`cover`) and fuzziness (`fuzz`) using additional noise functions.
    b. Calculate the mossed color (`mossed`) by blending the base rock color with the moss color based on `cover` and `fuzz`.
    c. Write the mossed color to the second tile position (`x + size`) using `RockTexture.write`.
10. Return the resulting texture object containing `pixels`, `width`, and `height`.

## Changing it
### Adjusting Noise Influence on Base Rock
1. Modify the calculation of `t` inside the nested loops in `RockTexture.draw`.
2. Adjust the weights applied to `grain`, `speck`, and `crack` (e.g., changing `0.75` or `0.6`).
3. Verify the resulting texture appearance by running tests that consume the output of `RockTexture.draw`.

### Changing Moss Appearance
1. Modify the calculation of `cover` or `fuzz` within the `if (tiles === 2)` block of `RockTexture.draw`.
2. Adjust the noise function parameters (e.g., changing `5, 4` in `fbm` or `96` in `tile`) used for moss generation.
3. Ensure that the moss color blending logic (`[0, 1, 2].map(...)`) still produces visually coherent results with the base rock color.

## Contracts & pitfalls
- The texture generation relies on the `RockRecipe` containing valid color definitions for `color`, `darkColor`, and `mossColor` that `TextureColor.parse` can handle.
- The output pixel array is always 4 bytes per pixel (RGBA), with alpha fixed at 255 in `RockTexture.write`.
- The texture generation is deterministic based on the input `seed` and `RockRecipe`.
- The moss tile is always placed immediately adjacent to the primary tile (at `x + size`).

## Configuration
No configuration.
