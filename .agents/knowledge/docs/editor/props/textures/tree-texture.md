# TreeTexture (`src/editor/props/textures/tree-texture.ts`)

This file is responsible for generating the combined texture atlas for a tree prop, separating the bark (trunk) and foliage (leaves) into distinct halves of the texture tile.

## Look here to
- How to adjust the noise functions (`TextureNoise.fbm`, `TextureNoise.tile`) used for bark ridges or leaf distribution.
- Where to modify the logic for rendering leaves when `recipe.leafShape` is 'cards'.
- How to change the default tile size (`TREE_TILE`) used for texture generation.
- What parameters control the blending between `barkColor` and `barkDark` during bark generation.

## Not here
- The definition of `TreeRecipe` structure: defined in [../prop-types.md](/src/editor/props/prop-types.md).
- The implementation details of noise functions: provided by [./texture-noise.ts](/src/editor/props/textures/texture-noise.ts).
- The implementation of color mixing: handled by the private static method `TreeTexture.mix`.

## How it works
### Generating Bark Texture
1. The `TreeTexture.draw` method initializes a pixel array of size `size * 2` by `size`.
2. It iterates over the `size` x `size` grid for the bark half (left side).
3. For each point, it calculates `ridge` using `TextureNoise.fbm(u, v * 0.15, 6, 4, seed)` and `groove` using `TextureNoise.tile(u, v * 0.1, 10, seed + 5)`.
4. A blending factor `t` is computed based on `ridge` and `groove`.
5. `TreeTexture.put` is called to set the pixel color using `TreeTexture.mix(dark, bark, t)` on the left half of the atlas.

### Generating Foliage Texture (Cards Shape)
1. If `recipe.leafShape === 'cards'`, the code sets the ground color on the right half of the atlas using `TreeTexture.mix(leaf, leaf2, 0.5)` and sets alpha to 0.
2. `FoliagePainter.twig` is called to paint the leaves onto the right half of the atlas.

### Generating Foliage Texture (Other Shapes)
1. If `recipe.leafShape` is not 'cards', the code iterates over the `size` x `size` grid for the foliage half (right side).
2. It calculates noise values (`t` and `speck`) using `TextureNoise.fbm` and `TextureNoise.tile`.
3. A shade factor is determined, incorporating `recipe.foliage.onClumps`.
4. The color `c` is calculated by mixing `leaf` and `leaf2` based on noise, and then scaling by the `shade` factor.
5. `TreeTexture.put` sets the pixel color on the right half of the atlas.
6. If `recipe.foliage.onClumps` is true, `FoliagePainter.cover` is called.

## Changing it
### Adjusting Bark Detail
1. Modify the parameters passed to `TextureNoise.fbm` or `TextureNoise.tile` within the bark generation loop in `TreeTexture.draw`.
2. Ensure the `seed` calculation remains consistent if changing noise parameters.

### Changing Leaf Shape Rendering
1. Modify the conditional check `if (recipe.leafShape === 'cards')` in `TreeTexture.draw`.
2. If changing the 'cards' path, ensure `FoliagePainter.twig` is still called correctly with the appropriate arguments.
3. If changing the non-'cards' path, ensure `FoliagePainter.cover` is called when `recipe.foliage.onClumps` is true.

## Contracts & pitfalls
- The bark half is always drawn on the left side (x < size) and the foliage half on the right side (x >= size).
- The `TreeTexture.mix` function assumes input colors (`a` and `b`) are arrays of length 3 (RGB).
- The foliage generation relies on `recipe.foliage.onClumps` to determine if `FoliagePainter.cover` should be called.
- The texture size is fixed by `TREE_TILE` unless explicitly overridden in the `draw` call.

## Configuration
No configuration.
