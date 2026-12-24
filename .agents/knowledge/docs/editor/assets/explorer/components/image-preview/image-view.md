# ImageViews (`src/editor/assets/explorer/components/image-preview/image-view.ts`)

This file provides pure mathematical utilities for calculating the scale and position of an image within a bounding box, handling zooming and panning logic without involving the DOM.

## Look here to
- Determine the correct scale and position to fit an image entirely within a specified box (`ImageViews.fit`).
- Implement zooming behavior that keeps a specific point under the image during scaling (`ImageViews.zoomAt`).
- Calculate the next discrete zoom step up or down from a current scale (`ImageViews.step`).
- Apply a smooth zoom factor based on a scroll wheel delta (`ImageViews.wheel`).
- Adjust the image position by a pixel offset (`ImageViews.pan`).

## Not here
- Rendering the image or managing the actual DOM element: this is purely mathematical calculation.
- Configuration of zoom limits: these are hardcoded constants within `ImageViews` (e.g., `MIN_SCALE`, `MAX_SCALE`).

## How it works
### Fitting an Image
1. `ImageViews.fit(image, box)` calculates the maximum scale that allows the image to fit within the box, respecting a margin.
2. If the calculated scale is greater than 1, it is floored to ensure pixel art remains sharp.
3. `ImageViews.centred` is called with the clamped scale to determine the final `ImageView` coordinates.

### Centering the Image
1. `ImageViews.centred(image, box, scale)` calculates the top-left corner (`x`, `y`) such that the image is centered within the `box` at the given `scale`.

### Zooming at a Point
1. `ImageViews.zoomAt(view, scale, px, py)` determines the next discrete scale (`next`) using `ImageViews.clamp`.
2. It calculates a ratio `k` between the next scale and the current scale.
3. The new coordinates are calculated by adjusting the current point (`px`, `py`) based on the ratio `k` to maintain the point's position relative to the image.

### Stepping Zoom
1. `ImageViews.step(scale, direction)` finds the next or previous scale from `ImageViews.STEPS`.
2. If zooming in (`direction > 0`), it finds the smallest step greater than the current scale (with a tolerance).
3. If zooming out (`direction < 0`), it finds the largest step smaller than the current scale (with a tolerance).

### Wheel Zoom
1. `ImageViews.wheel(scale, deltaY)` calculates a new scale by applying an exponential factor derived from `deltaY` (where positive `deltaY` moves out/zooms out).
2. The result is passed through `ImageViews.clamp`.

### Panning
1. `ImageViews.pan(view, dx, dy)` creates a new `ImageView` by adding the pixel offsets (`dx`, `dy`) to the existing `x` and `y` coordinates.

## Changing it
### Adjusting Zoom Limits
1. Modify `ImageViews.MIN_SCALE` or `ImageViews.MAX_SCALE` within `ImageViews`.
2. If changing limits affects how `ImageViews.step` behaves, review the tolerance logic in `ImageViews.step`.

### Changing Zoom Step Granularity
1. Modify the array `ImageViews.STEPS`.
2. If the new steps require different rounding behavior, adjust the logic in `ImageViews.fit` where `scale` is floored.

## Contracts & pitfalls
- `ImageViews.fit` assumes `box` dimensions are positive; otherwise, division by zero or negative results may occur.
- `ImageViews.zoomAt` relies on the input `view` having a valid, non-zero `scale` to calculate the ratio `k`.
- `ImageViews.step` uses a tolerance of `1.001` for finding the next/previous step; this value controls step detection sensitivity.
- `ImageViews.clamp` strictly enforces `MIN_SCALE` and `MAX_SCALE` regardless of input scale.

## Configuration
No configuration.
