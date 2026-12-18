# TextureComposerSpec (`src/editor/props/textures/texture-composer.spec.ts`)

This file contains unit tests verifying the behavior of `TextureComposer` and related texture generation logic for procedural props.

## Look here to
- verify how `TextureComposer.compose` handles cases where no image assets are provided for a texture part.
- check the texture tiling and layering logic when an image is provided for a texture part (e.g., bark texture repetition).
- confirm the atlas generation when combining albedo and normal maps for a texture part.
- test the cutout functionality when a recipe specifies 'cards' for a leaf shape.
- see how the atlas size is dynamically enlarged based on the `size` property in the material configuration.
- understand the conditions under which a specific texture part (like moss) is included or excluded based on the recipe.

## Not here
- The definition of texture parts or how they are generated: handled by `PropGenerators` ([../generators/prop-generators.md]).
- The structure of the base prop document: defined in `PropDefaults` ([../prop-defaults.md]).
- The reading/writing of binary prop files: handled by `PropBinReader` and `PropBinWriter` ([../format/prop-bin-reader.md], [../format/prop-bin-writer.md]).

## How it works
### Testing texture composition without images
1. Create a `PropDocument` using `PropDefaults.create('tree')`.
2. Generate the base texture using `generated(doc)()`.
3. Call `TextureComposer.compose` using the generated base texture, the parts derived from `part(doc)`, the material, and an empty Map for images.
4. Assert that the resulting texture's albedo matches the base texture, and normal/cutout are null/false.

### Testing texture composition with image layering
1. Create a `PropDocument` using `PropDefaults.create('tree')` and set material parts to include an image asset.
2. Generate the base texture using `generated(doc)`.
3. Call `TextureComposer.compose` providing the generated texture, parts, material, and a Map containing the image asset mapped to a generated `TexturePixels` (using `halves`).
4. Assert pixel values at specific UV coordinates to confirm layering (e.g., blue at bottom half, red at top half).

### Testing normal map atlas generation
1. Create a `PropDocument` and define a material part requiring a normal map asset.
2. Generate the base texture using `generated(doc)`.
3. Call `TextureComposer.compose` providing the generated texture, parts, material (with normal asset), and a Map containing the normal image asset.
4. Assert the resulting normal map's dimensions and check specific pixel values to verify strength and flipping effects.

### Testing cutout functionality
1. Create a `PropDocument` and set the material part to use an image asset.
2. Call `TextureComposer.compose` with the generated texture, parts, material, and image map.
3. Assert `cutout` is false.
4. Create a modified document where the recipe includes `leafShape: 'cards'`.
5. Call `TextureComposer.compose` with the modified document.
6. Assert `cutout` is true and check pixel values to confirm transparency (alpha=0) where the cutout occurs.

## Changing it
### Changing the default texture behavior when no image is provided
1. Locate the `it('keeps the generated texture where no image is given')` test case.
2. Modify the expected assertions within this test to reflect new default behavior for missing images.
3. If the logic in `TextureComposer.compose` needs changing, modify the function directly, as this test case covers the default path.

### Modifying texture layering logic
1. Locate the `it('puts the bark image on the bark only, upright and repeated up the branch')` test case.
2. Adjust the `halves` function or the expected pixel values in the assertions to match the desired layering pattern.
3. Ensure the `at` helper function correctly maps UV coordinates to pixel data.

## Contracts & pitfalls
- The `halves` function assumes the input size is square and divides the area exactly in half for top/bottom assignment.
- The `at` helper function relies on UV coordinates being normalized (0 to 1) relative to the texture's width and height.
- The `TextureComposer.compose` function relies on `PropGenerators.get(doc.generator).texture` providing a valid base texture when no image assets are present.
- The `PropBake.geometry` vertices must have UV coordinates that fall within the expected atlas boundaries for correct texture mapping.

## Configuration
No configuration.
