# HeightmapFileService (`src/editor/terrain/heightmap/heightmap-file.service.ts`)

This service handles the logic for selecting and reading various file types (.r16/.raw, TIFF, standard images) into a usable `Heightmap` object.

## Look here to
- How to load a heightmap from a raw 16-bit or raw file format.
- What file extensions are accepted by the file picker when loading a heightmap.
- How to process a standard image file (like PNG or JPG) into a heightmap.
- Where to find the logic for checking if a file is a TIFF file.

## Not here
- The definition of the `Heightmap` object itself (from `omega-game-engine`).
- The specific decoding logic for TIFF files (in [editor/assets/tiff/tiff-decoder.md](/editor/assets/tiff/tiff-decoder.md)).
- The mapping from decoded TIFF data to a heightmap (in [editor/assets/tiff/tiff-samples.md](/editor/assets/tiff/tiff-samples.md)).
- The internationalization strings used for error messages (via [i18n/i18n.md](/i18n/i18n.md)).

## How it works
### Loading a raw or .r16/.raw file
1. The `load` method checks if the file name matches `/\.(r16|raw)$/i`.
2. If true, it reads the file's `arrayBuffer()`.
3. It creates a `Heightmaps.fromRaw` map from the buffer.
4. It checks if the map width is less than 2; if so, it throws an error using the localized string `tr('error.file_too_small')`.
5. It resolves with the map, setting `bits` to 16.

### Loading a TIFF file
1. The `load` method checks if `TiffFiles.matches(file.name)` is true.
2. It reads the file's `arrayBuffer()` and decodes it using `TiffDecoder.decode`.
3. It checks if the minimum dimension of the decoded image is less than 2; if so, it throws an error using `tr('error.file_too_small')`.
4. It converts the image to a heightmap using `TiffSamples.toHeightmap(image)`.
5. It determines `bits` based on `image.bits` (16 if >= 16, otherwise 8).

### Loading a standard image (PNG, JPG, etc.)
1. If the file is not raw/r16 and not a TIFF, it proceeds to load as a standard image.
2. It uses `createImageBitmap(file)` to load the image asynchronously.
3. It creates a temporary canvas element and draws the bitmap onto it.
4. It closes the bitmap.
5. It extracts RGBA data from the canvas context using `ctx.getImageData`.
6. It creates the heightmap using `Heightmaps.fromRgba` with the canvas dimensions.
7. It resolves with the map, setting `bits` to 8.

### Picking a file
1. The `pick` method creates a hidden `<input type="file">` element.
2. It sets the `accept` attribute to include common image and heightmap extensions.
3. It attaches listeners to resolve the promise with the selected file or null upon cancellation.
4. It programmatically triggers the file input click.

## Changing it
### Changing accepted file extensions
1. Modify the `input.accept` string within the `pick` method to include new extensions.
2. If new extensions require specialized decoding (e.g., a new TIFF variant), update the logic within the `load` method to check for the new extension and call the appropriate decoder/processor.

### Adjusting the minimum size requirement
1. Locate the checks in both the raw/r16 block and the TIFF block within `load`.
2. Change the threshold from `< 2` to the desired minimum dimension.

## Contracts & pitfalls
- The `load` method assumes that if a file matches the raw/r16 pattern, it is guaranteed to be square based on the logic flow (though the check only verifies width < 2).
- The standard image loading relies on `createImageBitmap` succeeding and the canvas context being available (`!`).
- The `pick` method relies on the browser environment supporting `document.createElement('input')` and `input.click()`.
- The `bits` value returned must accurately reflect the data depth used by the consuming system (`omega-game-engine`).

## Configuration
No configuration.
