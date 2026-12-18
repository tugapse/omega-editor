# tiff-samples.spec.ts (`editor/assets/tiff/tiff-samples.spec.ts`)

This file contains unit tests defining the expected behavior of TIFF image sample transformations, specifically focusing on color space conversions, bit depth scaling, and heightmap generation.

## Look here to
- verify how `TiffFiles.matches` determines if a file name matches specific TIFF patterns.
- check the expected RGBA output when converting various TIFF image types (grey, 16-bit, RGB) to 8-bit RGBA.
- confirm how `TiffSamples.toHeightmap` handles different data types (float, int) and `noData` values.
- see the expected output when converting float data ranging from 0 to 1 versus out-of-range values.

## Not here
- The definition of `TiffImage` or `TiffFiles` structure (see `./tiff-files`).
- The implementation details of `TiffSamples.toRgba8` or `TiffSamples.toHeightmap` (see `./tiff-samples`).

## How it works
### Testing TIFF Name Matching
1. Call `TiffFiles.matches` for a list of file names (`['a.tif', 'a.TIFF', 'a.png', 'tif']`).
2. Assert that the resulting boolean array matches the expected pattern (`[true, true, false, false]`).

### Testing RGBA Conversion Logic
1. Call `rgba()` with input samples and optional `extra` parameters defining the source image properties.
2. Assert the returned RGBA array matches the expected pixel values based on the input configuration (e.g., `whiteIsZero: true`, `bits: 16`).

### Testing Heightmap Generation
1. Call `TiffSamples.toHeightmap()` with an input `TiffImage` created via `image()`.
2. Assert the resulting data array matches the expected scaled values, accounting for `noData` handling.

## Changing it
### Adjusting RGBA conversion expectations
1. Modify the input samples or `extra` parameters within the `it` blocks in `tiff-samples.spec.ts`.
2. Update the expected output array in the corresponding `expect()` call to reflect the new desired transformation result.

### Changing Heightmap scaling behavior
1. Modify the input samples or the `extra` parameters (e.g., changing `bits` or `format`) in the `image()` call within the heightmap tests.
2. Update the expected data array in the `expect()` call to match the new scaling logic.

## Contracts & pitfalls
- The `rgba` function relies on `TiffSamples.toRgba8` correctly interpreting the `TiffImage` structure provided by `image()`.
- Heightmap tests assume specific scaling behavior: floats 0-1 map to 0-255, and out-of-range values are clamped or handled by `noData`.
- The `image` helper function defaults to 8-bit grey unless `extra` overrides `channels`, `bits`, or `color`.

## Configuration
No configuration.
