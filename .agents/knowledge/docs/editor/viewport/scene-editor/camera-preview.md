# CameraPreview (`editor/viewport/scene-editor/camera-preview.ts`)

This file manages the rendering and lifecycle of a small, real-time preview window showing what a selected camera sees within the scene editor viewport.

## Look here to
- How to configure the size and position of the camera preview box using `CameraPreview.rect`.
- What steps are required to initialize or clean up the WebGL resources for the preview drawing.
- How to force a specific camera to render into the preview texture instead of its default target.
- Where to find the shader source code used for drawing the preview texture.

## Not here
- The definition of `Camera` or `SceneEntity`: these are imported from `omega-game-engine`.
- The logic for rendering the main scene: this file only draws the preview texture onto the canvas.
- The main application entry point: this is handled in `main.ts`.

## How it works
### Initializing the Preview State
1. Call `CameraPreview.rect(canvasWidth, canvasHeight, ratio, margin)` to calculate the required `PreviewRect` based on viewport size and aspect ratio.
2. Call `CameraPreview.begin(selected, ratio)`: If `selected` is a valid, active `Camera` (and not the main camera), the instance checks if the camera already targets a texture. If not, it temporarily sets `selected.targetTexture` to `PREVIEW_TEXTURE` and sets the target dimensions to the calculated preview size.

### Rendering the Preview
1. Call `CameraPreview.end()`: This restores the camera's original `targetTexture`, `targetWidth`, and `targetHeight` using the saved state.
2. It retrieves the render texture associated with `PREVIEW_TEXTURE` via `Resources.for(this.gl).getRenderTexture(name)`.
3. If the texture exists, it calls `this.draw(texture, this.rect)` to render the texture onto the canvas.

### Drawing the Texture
1. `draw` first ensures the necessary WebGL program is compiled and linked via `ensureProgram()`.
2. It sets up the drawing context by disabling depth/blend/cull and enabling scissor testing.
3. It draws a border frame by clearing the area defined by `r.x - b` to `r.width + 2 * b` with a specific color.
4. It sets the viewport to the preview rectangle (`r`) and draws the input `texture` using the compiled program and VAO.
5. Finally, it restores the main viewport settings.

## Changing it
### Adjusting Preview Box Sizing Logic
1. Modify the logic inside `CameraPreview.rect` to change how `width` and `height` are calculated based on `canvasWidth`, `canvasHeight`, or `ratio`.
2. If changing the default margin, update the `margin` parameter default in `CameraPreview.rect`.

### Changing the Preview Border Appearance
1. Modify the border thickness constant `b` inside the `draw` method.
2. Change the color used in `gl.clearColor(0.08, 0.09, 0.12, 1)` within the `draw` method.

## Contracts & pitfalls
- The `begin` method assumes that if `selected.targetTexture` is set, the camera is already configured to draw to a texture, and it skips overriding this setting.
- The `end` method relies on `this.saved` being correctly populated in `begin` to restore the camera's original rendering configuration.
- The `draw` method assumes that `Resources.for(this.gl).getRenderTexture(name)` will successfully return a texture object if the camera was configured to draw to `PREVIEW_TEXTURE`.
- The static `rect` method has hardcoded minimum dimensions (`canvasWidth < 200 || canvasHeight < 150`) and a hardcoded margin default of 12.

## Configuration
No configuration.
