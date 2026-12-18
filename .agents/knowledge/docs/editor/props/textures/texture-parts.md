# TextureParts (`src/editor/props/textures/texture-parts.ts`)

This file defines the structure for texture parts within a prop and provides static methods to manage and inject image data into model sources based on prop material definitions.

## Look here to
- determine which image references are required by a `PropDocument`'s materials.
- see how model sources are updated to incorporate specific texture images for their materials.
- find the structure (`TexturePart`) defining where and how an image maps onto a prop's texture.
- understand how a plain color material is converted into a `TexturePixels` object when a normal map is present.

## Not here
- The definition of `PropDocument` or `ModelSource` itself; these are imported from other modules.
- The concrete implementation of `TexturePixels` or `TextureNoise`; these are imported from `./texture-noise`.
- The logic for reading model files; this is handled by `../models/model-reader`.

## How it works
### Extracting required images
1. Call `TextureParts.images(doc)`: It first checks `doc.material.parts[WHOLE_PART]`. If present and has an `albedo`, it uses that part. Otherwise, it collects all parts from `doc.material.parts`.
2. It then extracts all non-null `albedo` and `normal` string references from these parts.
3. A `Set` is used to ensure only unique image references are returned in an array.

### Injecting images into models
1. Call `TextureParts.withGivenImages(sources, doc, images)`: It iterates over every `[ref, model]` pair in `sources`.
2. For each model, it iterates over its materials (`model.materials`).
3. It looks up the corresponding `TexturePart` using `TextureParts.modelPartId(ref, k)`.
4. If the part has an `albedo` reference, it retrieves the corresponding `TexturePixels` from `images` and updates the material with `{ ...m, image: albedo }`.
5. If no albedo is found, it checks for a `normal` map. If present and the material doesn't already have an image, it calls `TextureParts.plain` to create a placeholder texture and updates the material.
6. If no image is found, the material remains unchanged.
7. It tracks if any material changed (`changed`) and returns the new `ModelSources` map only if a change occurred, otherwise returns the original `sources`.

### Creating a plain texture
1. The private method `TextureParts.plain(color, width, height)` is called when a normal map requires a texture slot for a solid color.
2. It initializes a `Uint8ClampedArray` of size `width * height * 4`.
3. It converts the input `color` array (assumed to be normalized) to 0-255 RGBA values.
4. It populates the `pixels` array with the RGBA values and returns a `TexturePixels` object.

## Changing it
### Modifying image selection logic
1. Change the logic inside `TextureParts.images(doc)` to alter which parts are considered for image extraction (e.g., only considering specific part types).
2. If changing the logic, ensure the resulting array of image references is compatible with how `TextureParts.withGivenImages` expects to look them up in `ImagePixels`.

### Changing how normal maps are handled
1. Modify the conditional logic within `TextureParts.withGivenImages` to change when a normal map triggers the creation of a placeholder texture (e.g., only if the material color is not black).
2. If altering the fallback, the behavior of `TextureParts.plain` might need adjustment based on the new input assumptions.

## Contracts & pitfalls
- `TexturePart.rect`: The coordinates are expected to be in the range 0 to 1.
- `TexturePart.upright`: This boolean dictates the orientation of the image when mapped; changing this affects visual output.
- `TextureParts.withGivenImages`: This method assumes that if a `normal` reference exists in a `TexturePart`, the corresponding `ImagePixels` map contains an entry for it, or it will fall back to creating a plain texture.
- `TextureParts.plain`: Assumes the input `color` array is a valid, normalized color representation (e.g., [r, g, b, a]).

## Configuration
No configuration.
