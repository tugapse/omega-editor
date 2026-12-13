# Thumbnail Capture (`editor/scene/thumbnail-capture.ts`)

This file provides utility functions for calculating crop regions and capturing a JPEG representation of an HTML or Offscreen Canvas at a fixed thumbnail size.

## Look here to
- How to calculate the coordinates to crop a source image to fit a target size without stretching (`coverRect`)
- How to generate a JPEG Blob from a canvas element (`captureCanvas`)
- What the standard thumbnail dimensions are for scenes and prefabs
- When `captureCanvas` should be called relative to frame rendering

## Not here
- The definition of `HTMLCanvasElement` or `OffscreenCanvas`
- The specific implementation of `document.createElement('canvas')`

## How it works
### Capturing a Canvas Thumbnail
1. Check if the `source` canvas has defined width/height and if `document` is available. If not, return `Promise.resolve(null)`.
2. Call `coverRect` using the source dimensions to determine the region (`r`) that fills the target thumbnail size (`THUMBNAIL_WIDTH`/`THUMBNAIL_HEIGHT`) without stretching.
3. Create a new, blank canvas element sized to `THUMBNAIL_WIDTH` and `THUMBNAIL_HEIGHT`.
4. Get the 2D context (`ctx`) of the new canvas; if null, return `Promise.resolve(null)`.
5. Set `ctx.imageSmoothingQuality` to `'high'`.
6. Draw the relevant portion of the `source` onto the new canvas using the calculated region `r`.
7. Return a `Promise` that resolves with the JPEG `Blob` generated from the new canvas at 85% quality.

## Changing it
### Adjusting Thumbnail Size
1. Modify `THUMBNAIL_WIDTH` and `THUMBNAIL_HEIGHT` constants at the top of the file.
2. If the change affects downstream consumers, update any related configuration or rendering logic that relies on these constants.

### Changing JPEG Quality
1. Modify the quality parameter (currently `0.85`) in the `canvas.toBlob` call within `captureCanvas`.
2. Ensure any consuming code is aware of the potential change in file size/fidelity.

## Contracts & pitfalls
- `captureCanvas` returns `null` if the source canvas lacks dimensions or if `document` is not defined (e.g., in a non-browser environment).
- `coverRect` assumes the target dimensions are `THUMBNAIL_WIDTH` and `THUMBNAIL_HEIGHT` if no arguments are provided.
- The JPEG quality is hardcoded to `0.85` in `captureCanvas`.

## Configuration
No configuration.
