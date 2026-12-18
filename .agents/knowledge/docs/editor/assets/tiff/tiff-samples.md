# TiffSamples (`src/editor/assets/tiff/tiff-samples.ts`)

This file provides static methods to convert raw TIFF image samples into usable formats like 8-bit RGBA textures or 16-bit heightmaps.

## Look here to
- How to convert a `TiffImage` into `TexturePixels` (RGBA8).
- How to convert a `TiffImage` into `Heightmap` data.
- What the scaling logic is when converting non-integer TIFF formats to heightmaps.
- How to determine if a sample value is valid (not NaN, infinite, or `noData`).

## Not here
- The definition of `TiffImage` itself: found in [./tiff-files.md](/src/editor/assets/tiff/tiff-files.md).
- The definition of `TexturePixels`: found in [editor/props/textures/texture-noise.md](/editor/props/textures/texture-noise.md).
- The definition of `Heightmap`: found in [omega-game-engine.md](/omega-game-engine.md).

## How it works
### Converting to RGBA8 Texture
1. `TiffSamples.toRgba8` takes a `TiffImage`.
2. It determines the number of color channels (3 for 'rgb', 1 otherwise).
3. It calculates the color range using `TiffSamples.colorRange` and the scaling factor.
4. It determines if alpha is present and calculates `alphaMax`.
5. It iterates over every pixel (`p` from 0 to `count - 1`).
6. For each pixel, it calculates the alpha value, handling premultiplied alpha if necessary.
7. It iterates over the color channels (c=0 to 2), retrieving the sample value.
8. It checks if the sample is valid using `TiffSamples.isValue`; if so, it scales and applies the white-is-zero inversion.
9. The resulting scaled and clamped value is multiplied by 255 and stored in the `Uint8ClampedArray`.
10. The final alpha value is stored in the fourth channel.

### Converting to Heightmap
1. `TiffSamples.toHeightmap` takes a `TiffImage`.
2. It checks if the image is a plain 8/16-bit uint map (no `noData`).
3. It determines the min/max range, defaulting to 0/1 if the plain check fails.
4. It calculates the scaling factor based on the determined range.
5. It iterates over every pixel (`p` from 0 to `data.length - 1`).
6. It retrieves the sample value and checks validity using `TiffSamples.isValue`.
7. If valid, it calculates the scaled value, rounds it, and applies the white-is-zero inversion.
8. The resulting value is stored in the `Uint16Array`.

### Determining Sample Range
1. `TiffSamples.valueRange` iterates over all samples, stepping by `image.channels`.
2. It iterates over the specified number of channels (`channels`).
3. It uses `TiffSamples.isValue` to skip invalid samples.
4. It tracks the global minimum and maximum values found across all valid samples.
5. If no valid samples are found, it returns `{ min: 0, max: 1 }`.

### Determining Color Range
1. `TiffSamples.colorRange` first checks if the format is 'uint' and bits <= 16; if so, it returns the fixed range $\{0, 2^{bits}-1\}$.
2. Otherwise, it calls `TiffSamples.valueRange` to find the actual data range.
3. It returns the actual range unless the format is 'float' and the range is already $[0, 1]$, in which case it returns $\{0, 1\}$.

## Changing it
### Changing RGBA conversion behavior for specific formats
1. Modify the logic inside `TiffSamples.toRgba8` to alter how `alphaMax` is calculated based on `image.format`.
2. If the logic for alpha calculation changes, ensure the corresponding `Uint8ClampedArray` indexing remains correct.
3. Test against various `TiffImage` formats to verify the new scaling behavior.

### Adjusting Heightmap scaling for non-uint formats
1. Modify the calculation of `scale` within `TiffSamples.toHeightmap` to use a different normalization factor instead of `65535 / (max - min || 1)`.
2. If changing the scaling, verify that the `TiffSamples.valueRange` correctly captures the intended min/max for the new normalization.
3. Update tests to reflect the new expected output range for heightmaps.

## Contracts & pitfalls
- `TiffSamples.toRgba8` assumes that if `image.color` is not 'rgb', the color count is 1, and the first channel holds the relevant data for R, G, and B components (which are then treated as the same value if `colors` is 1).
- `TiffSamples.toHeightmap` relies on `image.channels` being the correct stride for iterating over samples.
- `TiffSamples.isValue` strictly defines a valid sample as finite and not equal to `image.noData`.
- The `colorRange` method has a hardcoded fallback for uint/16-bit images, which overrides dynamic range calculation.

## Configuration
No configuration.
