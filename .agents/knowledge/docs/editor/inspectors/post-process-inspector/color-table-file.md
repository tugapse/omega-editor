# ColorTableFile (`editor/inspectors/post-process-inspector/color-table-file.ts`)

This file defines constants and static methods for generating and representing color tables used in photo editing inspection processes.

## Look here to
- How to generate the default neutral color table data.
- How to create a PNG Blob representation of the color table.
- What the dimensions (width/height) of the color table are.

## Not here
- Logic for applying the color table to an image.
- Definitions of `ImageData` or `Uint8ClampedArray`.

## How it works
### Generating Neutral Color Table
1. `ColorTableFile.neutral()` is called to generate a `Uint8ClampedArray` representing the neutral color table.
2. Nested loops iterate over `height` (Y) and `width` (X) to set RGBA values in the `pixels` array based on modulo and division operations involving `SIZE`.
3. The resulting `Uint8ClampedArray` is returned.

### Creating PNG Blob
1. `ColorTableFile.png()` is called to generate a `Promise<Blob>`.
2. A new `canvas` element is created with dimensions set by `ColorTableFile.width` and `ColorTableFile.height`.
3. `canvas.getContext('2d')!.putImageData()` is used to draw the data from `ColorTableFile.neutral()` onto the canvas.
4. `canvas.toBlob()` converts the canvas content into a PNG `Blob`, resolving the promise upon success.

## Changing it
### Adjusting Color Table Size
1. Change the constant `SIZE` at the top of the file.
2. Update `ColorTableFile.width` and `ColorTableFile.height` if they rely on `SIZE` in a way not covered by the static properties.

## Contracts & pitfalls
- The `neutral()` method assumes `SIZE` is greater than 1 for the step calculation (`255 / (SIZE - 1)`).
- The `png()` method relies on the browser's `document` object being available.
- The `neutral()` method returns a `Uint8ClampedArray<ArrayBuffer>`, which must be handled correctly by consumers expecting image data.

## Configuration
No configuration.
