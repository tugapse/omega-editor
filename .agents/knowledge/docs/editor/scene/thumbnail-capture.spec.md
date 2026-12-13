# thumbnail-capture.spec.ts (editor/scene/thumbnail-capture.spec.ts)

This file contains unit tests verifying the behavior of the `coverRect` function, which calculates a cropped rectangle based on aspect ratio requirements.

## Look here to
- verify the expected output of `coverRect` for specific input dimensions
- test how `coverRect` handles wide aspect ratios (e.g., 16:9)
- confirm the centering logic when cropping a view to a target aspect ratio

## Not here
- The implementation details of `coverRect` itself; that is in [editor/scene/thumbnail-capture.ts](/editor/scene/thumbnail-capture.md).

## How it works
### Testing coverRect behavior
1. The test suite executes `coverRect` with various input dimensions (e.g., 1920x1080, 2000x800, 800x1000).
2. Assertions check if the returned rectangle (`{x, y, w, h}`) matches expected values, specifically verifying that the output maintains a 16:9 aspect ratio while fitting within the input bounds, centered appropriately.

## Changing it
### Adjusting the aspect ratio target
1. Modify the expected ratio calculation within the test assertions to reflect a different target aspect ratio.
2. If the underlying logic in [editor/scene/thumbnail-capture.ts](/editor/scene/thumbnail-capture.md) needs to change to support the new ratio, update that implementation as well.

## Contracts & pitfalls
- The tests assume `coverRect` always returns a rectangle object with `x`, `y`, `w`, and `h` properties.
- The tests rely on floating-point comparisons using `toBeCloseTo` for non-integer results.

## Configuration
No configuration.
