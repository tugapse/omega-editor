# Camera Preview Spec (`editor/behaviours/scene-editor/camera-preview.spec.ts`)

This file contains unit tests defining the expected behavior and constraints of the `previewRect` function, which calculates the dimensions and position of a camera preview area.

## Look here to
- verify the exact pixel coordinates and dimensions returned by `previewRect` for standard aspect ratios.
- confirm the maximum width constraint (360px) applied to the preview rectangle.
- check how `previewRect` behaves when the viewport is too small to render a preview.
- test the height-limited scaling behavior for non-standard aspect ratios (e.g., 9/16).

## Not here
- The implementation logic of `previewRect` itself; this file only tests it.
- Configuration settings for the camera preview area.

## How it works
### Testing `previewRect` behavior
1. Call `previewRect(width, height, aspectRatio)` with specific dimensions and aspect ratios.
2. Assert the returned object matches the expected coordinates and dimensions (e.g., bottom-right placement, quarter width).
3. Assert the returned width is capped at 360px if the calculated width exceeds it.
4. Assert the returned dimensions are constrained by height if the aspect ratio dictates a taller shape.
5. Assert that `previewRect` returns `null` if the viewport dimensions are too small.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The function `previewRect` must adhere to the specific coordinate system (bottom-right placement, quarter width calculation).
- The maximum width of the preview rectangle is strictly enforced at 360px.
- If the viewport is smaller than a certain threshold (implied by the "tiny viewport" test), `previewRect` must return `null`.

## Configuration
No configuration.
