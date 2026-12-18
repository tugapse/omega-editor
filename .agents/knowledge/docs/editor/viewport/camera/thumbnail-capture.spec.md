# thumbnail-capture.spec.ts (`editor/viewport/camera/thumbnail-capture.spec.ts`)

This file contains unit tests verifying the `ThumbnailCapture.coverRect` utility function's ability to calculate the correct bounding rectangle for a 16:9 crop centered within any given input aspect ratio.

## Look here to
- verify the `ThumbnailCapture.coverRect` calculation for a 16:9 crop on a 1920x1080 input
- test how `ThumbnailCapture.coverRect` handles wide aspect ratios (e.g., 2000x800)
- check the centering and scaling logic when cropping a tall input (e.g., 800x1000)

## Not here
- The definition or implementation of `ThumbnailCapture` itself (see `./thumbnail-capture`).

## How it works
### Testing 16:9 Cropping Logic
1. The test suite executes `ThumbnailCapture.coverRect` with various input dimensions.
2. For a 1920x1080 input, the function is expected to return the input dimensions unchanged.
3. For a wide input (2000x800), the function calculates the required 16:9 width based on the height (800) and determines the centered X offset.
4. For a tall input (800x1000), the function calculates the required 16:9 height based on the width (800) and determines the centered Y offset.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The function relies on precise floating-point comparisons, as indicated by the use of `toBeCloseTo`.
- The expected output for a 16:9 crop is always centered within the input dimensions.

## Configuration
No configuration.
