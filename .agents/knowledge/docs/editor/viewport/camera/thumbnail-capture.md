# ThumbnailCapture (`src/editor/viewport/camera/thumbnail-capture.ts`)

This file defines constants and a class responsible for programmatically capturing and cropping visual representations (thumbnails) from a canvas element.

## Look here to
- How to calculate the specific region on a source image that covers a target size without stretching?
- How to generate a JPEG Blob thumbnail from a canvas element using the 'cover' cropping logic?
- What are the default dimensions used when capturing a thumbnail?

## Not here
- Logic for rendering content onto the canvas: Handled by the canvas context itself.
- Global environment readiness checks: These are implicitly checked within `ThumbnailCapture.capture` but related environment checks might be in [environment.md](/environment.md).

## How it works
### Capturing a Thumbnail
1. Check if the input `source` canvas has defined width/height and if `document` is available. If not, resolve to `null`.
2. Call `ThumbnailCapture.coverRect` using the source dimensions to determine the required crop rectangle (`r`) based on the fixed thumbnail dimensions (`THUMBNAIL_WIDTH`, `THUMBNAIL_HEIGHT`).
3. A new, fixed-size canvas is created (`THUMBNAIL_WIDTH` x `THUMBNAIL_HEIGHT`).
4. The 2D context is obtained, and `ctx.imageSmoothingQuality` is set to `'high'`.
5. `ctx.drawImage` is called, drawing the calculated region (`r.x`, `r.y`, `r.w`, `r.h`) from the `source` onto the new canvas, scaled to fit the target dimensions.
6. The new canvas is converted to a JPEG Blob using `canvas.toBlob` with a quality of 0.85, which is then returned in a Promise.

## Changing it
### Adjusting Thumbnail Size
1. Modify the `THUMBNAIL_WIDTH` and `THUMBNAIL_HEIGHT` constants at the top of the file.
2. If the change affects how the resulting image is used elsewhere, update any consuming logic that relies on these constants.

### Changing JPEG Quality
1. Modify the JPEG quality parameter (currently `0.85`) within the `canvas.toBlob` call inside `ThumbnailCapture.capture`.

## Contracts & pitfalls
- `ThumbnailCapture.capture` returns `null` if the input canvas lacks size or if `document` is undefined, which must be handled by the caller.
- The `coverRect` calculation assumes a center-crop approach when calculating the offset (`(sourceWidth - w) / 2`).
- The JPEG encoding quality is hardcoded to 0.85.

## Configuration
No configuration.
