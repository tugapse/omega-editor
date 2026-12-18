# TextureComposer (`src/editor/props/textures/texture-composer.ts`)

This file is responsible for composing the final texture atlases (albedo and normal maps) for a prop by integrating individual part textures and a base generated texture.

## Look here to
- determine if the prop's textures should be generated from a single whole image or composed from multiple parts.
- find the logic for scaling the texture atlas size (`TEXTURE_MAX`) based on the required dimensions of parts with images.
- understand how part images are mapped onto the final atlas using `TextureComposer.fill`.
- check the constraints on image repetition (`repeat`) when calculating texture atlas dimensions.

## Not here
- The definition of a prop's texture structure: `PropTextures` is defined here, but its usage context is in `../prop-types`.
- The specific image decoding or retrieval mechanism: `ImagePixels` is used but defined elsewhere.
- The implementation details of texture resizing: `PixelResizer` is imported but its logic is external.

## How it works
### Composing from Whole Image
1. Check if the `whole` part of the material has an albedo image (`cover`).
2. If `cover` exists, call `TextureComposer.whole(cover, whole, images)` to generate textures using only the whole image.
3. `TextureComposer.whole` retrieves the normal map from the whole image's set, creates a flat normal map if needed, and draws it onto the albedo.

### Composing from Parts
1. If no whole image is present, the process starts with a base generated texture (`base = generated()`).
2. Identify all parts that have assigned images (`given` list).
3. Calculate the required scaling factor `k` by iterating over all parts with images, determining the necessary size based on part dimensions and image needs, and ensuring the final size does not exceed `TEXTURE_MAX`.
4. Determine final `width` and `height` using the calculated `k`.
5. Create the final `albedo` atlas, resizing the `base` if `k > 1` using `PixelResizer.fit`.
6. If any part has a normal map, create a `normal` atlas using `TextureComposer.flatNormal(width, height)`.
7. Iterate through `given` parts:
    a. Calculate the pixel rectangle (`rect`) for the part within the final atlas dimensions.
    b. If albedo exists, call `TextureComposer.drawAlbedo` to place the image, potentially setting `cutout` if holes are detected.
    c. If a normal map exists, call `TextureComposer.drawNormal` to place the normal map data.
8. Return the resulting `PropTextures`.

## Changing it
### Adjusting Texture Size Limits
1. Modify the constant `TEXTURE_MAX` in `src/editor/props/textures/texture-composer.ts`.
2. If changing the limit affects how scaling is calculated, review the logic within `TextureComposer.compose` where `k` is adjusted against `TEXTURE_MAX`.

### Changing Hole Detection Threshold
1. Modify the constant `HOLE_ALPHA` in `src/editor/props/textures/texture-composer.ts`.
2. This change directly affects the boolean returned by `TextureComposer.hasHoles` when processing albedo maps.

## Contracts & pitfalls
- The `TextureComposer.compose` function assumes that if `cover` is present, it should be used exclusively, bypassing part composition logic.
- The scaling factor `k` calculation relies on `material.size` being a valid upper bound for the required texture size.
- `TextureComposer.fill` uses `lastFit` (a `WeakMap`) for caching resized textures; if this cache is not managed correctly elsewhere, texture quality might degrade across multiple compositions.
- `TextureComposer.drawNormal` relies on `set.flipGreen` and `set.strength` from `PartTextures` to correctly transform the normal map data.

## Configuration
No configuration.
