# ImageCodec (`src/editor/props/creator/image-codec.ts`)

This file provides static methods for encoding texture data to PNG and decoding image bytes (PNG, JPEG, WebP) into `ImageBitmap` objects, handling pixel scaling and conversion to `TexturePixels`.

## Look here to
- how to convert `TexturePixels` into PNG bytes for storage
- how to load image bytes (PNG, JPEG, WebP) into an `ImageBitmap`
- how to scale an `ImageBitmap` down to fit a maximum side length (`max`)
- where to find the `TexturePixels` structure definition

## Not here
- The definition of `TexturePixels`: defined in [editor/props/textures/texture-noise.md](/editor/props/textures/texture-noise.md).
- The implementation of `OffscreenCanvas` or `ImageBitmap` creation: handled by browser APIs.

## How it works
### Encoding PNG
1. `ImageCodec.encodePng(texture)` takes `TexturePixels`.
2. An `OffscreenCanvas` is created matching the texture dimensions.
3. `ctx.putImageData` renders the texture pixels onto the canvas.
4. `canvas.convertToBlob({ type: 'image/png' })` converts the canvas content to a Blob.
5. The resulting Blob is converted to a `Uint8Array` and returned.

### Decoding Image
1. `ImageCodec.decode(bytes)` accepts `Uint8Array` or `Blob`.
2. If `bytes` is a `Uint8Array`, it is wrapped into a `Blob`.
3. `createImageBitmap(blob)` is called to asynchronously decode the image data.

### Scaling Image to Pixels
1. `ImageCodec.pixels(image, max)` takes an `ImageBitmap` and a maximum side length.
2. A scaling factor `k` is calculated based on `max` and the image's largest side.
3. New dimensions (`width`, `height`) are calculated, ensuring a minimum of 1.
4. An `OffscreenCanvas` is created at the new dimensions.
5. `ctx.drawImage` scales the input `image` onto the new canvas, using `'high'` smoothing quality.
6. `image.close()` is called to release the original image resource.
7. `ctx.getImageData` extracts the scaled pixels, which are returned as a `TexturePixels` object.

### Converting Texture to ImageData
1. `ImageCodec.toImageData(texture)` takes `TexturePixels`.
2. A new `ImageData` object is constructed using the texture's pixel data and dimensions.

## Changing it
### Changing PNG encoding format
1. Modify `ImageCodec.encodePng` to use a different MIME type in `canvas.convertToBlob`.
2. Ensure the calling code handles the resulting data type if the format changes.

### Changing image scaling logic
1. Modify the calculation of `k` or the resulting `width`/`height` in `ImageCodec.pixels`.
2. Verify that `image.close()` is called correctly in all exit paths within `ImageCodec.pixels`.

## Contracts & pitfalls
- `ImageCodec.encodePng` relies on the input `texture` having valid `width` and `height` properties.
- `ImageCodec.pixels` must ensure `image.close()` is called to prevent memory leaks when processing `ImageBitmap` objects.
- The `decode` method assumes the provided bytes are valid image formats supported by `createImageBitmap` (PNG, JPEG, WebP).
- The `pixels` method assumes the `OffscreenCanvas` context will successfully return a 2D context.

## Configuration
No configuration.
