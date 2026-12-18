# TiffDecoder (`src/editor/assets/tiff/tiff-decoder.ts`)

This file provides the `TiffDecoder` class responsible for parsing and decoding TIFF files into a structured `TiffImage` format, handling various TIFF metadata and sample types.

## Look here to
- How to decode a TIFF file from an `ArrayBuffer` using `TiffDecoder.decode`.
- What conditions cause `TiffDecoder.decode` to throw an error regarding file size or unsupported formats.
- How to find the main, non-thumbnail page of a TIFF file using `TiffDecoder.mainPage`.
- Where the logic for handling different photometric interpretations (like RGB vs. others) resides.

## Not here
- The definition of `GeoTIFF` or `GeoTIFFImage` objects; these come from the `geotiff` library.
- The implementation details of `TiffPredictor`; it is imported from `./tiff-predictor`.
- The definition of `TiffImage` structure; this is imported from `./tiff-files`.

## How it works
### Decoding a TIFF file
1. `TiffDecoder.decode` receives an `ArrayBuffer` (`bytes`).
2. It asynchronously imports `geotiff` and uses `fromArrayBuffer` to create a `GeoTIFF` object.
3. `TiffDecoder.mainPage` is called on the `GeoTIFF` to find the primary image page.
4. The width and height are extracted from the page. If `width * height` exceeds `MAX_PIXELS`, an error is thrown.
5. Photometric interpretation and sample format are read from the page's file directory. If the format is unsupported, an error is thrown.
6. If `photometric` is greater than `Photometric.Rgb` (i.e., not RGB), and bits are greater than 8, an error is thrown; otherwise, `page.readRGB` is called, and a `TiffImage` is returned.
7. If the photometric interpretation is RGB and channels are >= 3, `page.readRasters` is called.
8. `TiffDecoder.repairPredictor` is called to potentially correct byte order issues for big-endian files.
9. The final `TiffImage` is constructed, determining the `color` ('rgb' or 'grey') based on the photometric interpretation and channel count.

### Finding the main page
1. `TiffDecoder.mainPage` iterates through all images in the `tiff` object using `tiff.getImageCount()`.
2. For each page, it checks the `NewSubfileType` tag. If the least significant bit is 0, that page is returned as the main page.
3. If the loop completes without finding a non-thumbnail page, the first image (`tiff.getImage(0)`) is returned.

## Changing it
### Increasing the maximum supported TIFF size
1. Modify the constant `MAX_PIXELS` in `src/editor/assets/tiff/tiff-decoder.ts` to allow larger dimensions.

### Adding support for a new TIFF sample format
1. Update the `FORMATS` record in `src/editor/assets/tiff/tiff-decoder.ts` to map the new sample format number to its corresponding `TiffImage['format']`.
2. Update the logic within `TiffDecoder.decode` to handle the new format if necessary, ensuring it passes validation checks.

## Contracts & pitfalls
- The decoder assumes that if `PhotometricInterpretation` is not explicitly set, it defaults to `Photometric.BlackIsZero`.
- `TiffDecoder.repairPredictor` only runs if the page is little-endian, bits are 8 or less, AND the predictor tag is 2.
- If the TIFF is big-endian, has bits > 8, and a predictor, it must be a `Uint16Array` or `Int16Array` for `TiffPredictor.undo` to succeed.
- The `alpha` determination relies on the `ExtraSamples` tag being present and having specific values (1 or 2).

## Configuration
No configuration.
