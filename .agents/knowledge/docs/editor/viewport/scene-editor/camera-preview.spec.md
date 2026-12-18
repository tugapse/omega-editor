# CameraPreview.spec.ts (`src/editor/viewport/scene-editor/camera-preview.spec.ts`)

This file contains unit tests verifying the behavior and constraints of the `CameraPreview.rect` function, which calculates the position and dimensions of a camera preview rectangle within a viewport.

## Look here to
- verify the exact coordinates and dimensions returned by `CameraPreview.rect` for a standard aspect ratio.
- confirm the maximum width constraint (360px) is enforced when calculating the preview rectangle.
- check how `CameraPreview.rect` behaves when the requested aspect ratio is tall (e.g., 9/16).
- determine the conditions under which `CameraPreview.rect` returns `null` due to viewport size limitations.

## Not here
- The implementation details of `CameraPreview.rect` itself; this file only tests it.
- Logic for rendering or displaying the camera preview; this is purely a calculation test.

## How it works
### Testing CameraPreview.rect calculation
1. Call `CameraPreview.rect(width, height, aspectRatio)` with specific viewport dimensions and aspect ratio.
2. Assert the returned object matches expected values (e.g., bottom-right positioning, specific dimensions).
3. Assert the returned width is capped at 360px if the calculated width exceeds this limit.
4. Assert the returned height is correctly constrained when a tall aspect ratio is provided.
5. Assert `null` is returned if the viewport dimensions are too small for a valid preview calculation.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The function `CameraPreview.rect` must return `null` if the viewport is too small, as tested by `it('none in a tiny viewport')`.
- The calculated width must not exceed 360 pixels, as enforced by `it('is at most 360 px wide')`.
- The function's output must adhere to the specific coordinate system (bottom-right corner placement) as defined in the first test case.

## Configuration
No configuration.
