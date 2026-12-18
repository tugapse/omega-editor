# tiff-decoder.spec.ts (`editor/assets/tiff/tiff-decoder.spec.ts`)

This file contains unit tests verifying the decoding and conversion capabilities of TIFF data structures, including handling different bit depths, endianness, and LZW compression.

## Look here to
- verify if 16-bit heights are read correctly for both little and big endian formats
- test the decoding of float elevation data from TIFF files
- confirm the correct decoding of big-endian 16-bit color data using the predefined LZW marker
- check the behavior of `TiffConverter.toPng` when provided with a corrupt TIFF file
- confirm that `TiffConverter.toPng` correctly names the output PNG file based on the input TIFF name

## Not here
- The implementation of the TIFF decoding logic itself (see `TiffDecoder` in `./tiff-decoder.ts`).
- The definition of TIFF sample structures (see `TiffSamples` in `./tiff-samples.ts`).
- The implementation of TIFF to PNG conversion (see `TiffConverter` in `./tiff-converter.ts`).

## How it works
### Testing 16-bit heightmap decoding
1. `greyTiff` generates a raw, uncompressed TIFF buffer for a given width, values, kind ('u16' or 'f32'), and endianness.
2. `TiffDecoder.decode` processes this buffer.
3. `TiffSamples.toHeightmap` converts the decoded data into a heightmap structure.
4. Assertions verify that the resulting map dimensions and data match the input parameters for both little and big endian cases.

### Testing float elevation decoding
1. `greyTiff` generates a raw TIFF buffer using 'f32' kind and little endianness.
2. `TiffDecoder.decode` processes the buffer.
3. `TiffSamples.toHeightmap` converts the data.
4. Assertions verify the format and bit depth of the decoded image and the resulting heightmap data.

### Testing LZW color decoding
1. `bytes(MAC_LZW)` converts the base64 encoded LZW data into an `ArrayBuffer`.
2. `TiffDecoder.decode` processes this buffer.
3. `TiffSamples.toRgba8` extracts pixel data from the decoded image.
4. Assertions iterate over the pixels to confirm the calculated RGB values match the expected formula based on coordinates (red: 3x, green: 6y, blue: 2(x + y)).

### Testing TIFF to PNG conversion robustness
1. `TiffConverter.toPng` is called with a known broken file (which is expected to reject).
2. `TiffConverter.toPng` is called with the known good LZW TIFF data.
3. Assertions verify that the broken file call rejects and the good file call successfully returns a PNG object, which is then converted to an `ImageBitmap` for final dimension verification.

## Changing it
### Modifying the LZW data marker
1. Update the `MAC_LZW` constant with new base64 data if the compression standard changes.
2. Ensure the expected pixel values in the third test case are updated to match the new data structure.

## Contracts & pitfalls
- `greyTiff` assumes that the input `values.length` is perfectly divisible by `width` when creating the TIFF structure.
- The LZW test relies on the specific structure defined by `MAC_LZW` (8x4, RGB, 16-bit, big-endian, LZW with horizontal predictor).
- `TiffConverter.toPng` is expected to throw an error when given invalid TIFF data.

## Configuration
No configuration.
