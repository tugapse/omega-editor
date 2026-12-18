# TiffFiles (`editor/assets/tiff/tiff-files.ts`)

This file defines the structure for a decoded TIFF image (`TiffImage`) and provides a utility class (`TiffFiles`) to recognize TIFF file names.

## Look here to
- check if a given file name matches the TIFF extension
- understand the structure of pixel data once a TIFF file has been decoded
- determine the expected format of pixel samples (e.g., 'uint', 'float')

## Not here
- The actual logic for reading or decoding TIFF file contents
- Definitions for other image formats

## How it works
### File Recognition
1. `TiffFiles.matches(name)` is called with a file name string.
2. It returns `true` if the name matches the regex `/\.tiff?$/i`, indicating it is a TIFF file.

### Image Data Structure
1. The `TiffImage` interface defines the structure for image data.
2. It requires `width`, `height`, `channels`, `bits`, and `format` for dimensions and data type.
3. It specifies color modes (`color`: 'grey' | 'rgb') and alpha handling (`alpha`: 'none' | 'straight' | 'premultiplied').
4. It holds the raw pixel data in `samples: ArrayLike<number>`.

## Changing it
### Adjusting TIFF File Name Matching
1. Modify the regex within `TiffFiles.matches(name)` if support for different extensions is needed.

### Modifying Image Data Structure
1. Update the `TiffImage` interface to add or change properties like `channels`, `color`, or `alpha` to reflect new data requirements.

## Contracts & pitfalls
- `TiffImage.samples` must be an `ArrayLike<number>` containing row-by-row channel data.
- The `format` property ('uint' | 'int' | 'float') must accurately reflect the underlying data type of the samples.
- `TiffFiles.matches` relies on case-insensitive matching for `.tiff` or `.tif`.

## Configuration
No configuration.
