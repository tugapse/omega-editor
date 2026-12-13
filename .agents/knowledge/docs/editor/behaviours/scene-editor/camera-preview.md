# CameraPreview (`src/editor/behaviours/scene-editor/camera-preview.ts`)

This file manages the rendering of a live preview texture for a selected camera within the scene editor, drawing the camera's view into a dedicated render texture during the scene rendering cycle.

## Look here to
- How to configure the size and position of the preview box using `previewRect`?
- What steps are required to initialize or destroy the `CameraPreview` instance?
- How to ensure the preview texture settings are correctly restored after rendering?
- Where is the raw WebGL shader code for the preview rendering defined?

## Not here
- The definition of `Camera`, `SceneEntity`, or `Resources` is found in `omega-game-engine`.
- The main application entry point is in [main.md](/main.md).

## How it works
### Preview setup flow
1. Call `CameraPreview.begin(selected, ratio)`: Checks if `selected` is an active `Camera` (and not `Camera.mainCamera`).
2. Calculates the required preview dimensions using `previewRect` based on canvas size and ratio.
3. If the camera does not already use a target texture, it saves the camera's existing texture settings and forces the camera to use `PREVIEW_TEXTURE` with the calculated dimensions.
4. Call `CameraPreview.end()`: Retrieves the camera, restores its original target texture settings using the saved data, and retrieves the render texture associated with `PREVIEW_TEXTURE`.
5. If the texture and `rect` are available, `CameraPreview.draw` is called to render the texture to the screen.

### Rendering flow (`draw` method)
1. `CameraPreview.draw` first ensures the WebGL program is compiled and linked via `ensureProgram()`.
2. It sets up the rendering context by disabling depth, blend, and cull face testing, and enabling scissor testing.
3. It draws a border frame around the preview area by clearing the scissor-defined region.
4. It sets the viewport to the exact preview dimensions (`r.x`, `r.y`, `r.width`, `r.height`).
5. It binds the texture retrieved from `Resources.for(this.gl).getRenderTexture(name)` and draws a single triangle using the compiled program and VAO.
6. It restores the original viewport and re-enables depth testing if it was previously enabled.

## Changing it
### Adjusting preview size constraints
1. Modify the logic inside `previewRect` to change the scaling factors (e.g., changing `0.25` or `0.4`) or the minimum size checks (`200`, `150`).
2. If the logic needs to depend on external configuration, update the call site in `CameraPreview.begin` to pass in configuration values instead of relying on hardcoded defaults.

### Changing the rendering appearance (border/clear color)
1. Modify the hardcoded border width (`const b = 2;`) inside `CameraPreview.draw`.
2. Change the color values used in `gl.clearColor(0.08, 0.09, 0.12, 1);` within `CameraPreview.draw`.

## Contracts & pitfalls
- The `CameraPreview` relies on `Resources.for(this.gl).getRenderTexture(name)` successfully finding the render texture associated with `PREVIEW_TEXTURE` during `end()`.
- The `begin()` method assumes that if `selected.targetTexture` is set, the camera is already managing its own preview rendering, and this component will not override it.
- The `draw` method assumes the WebGL context (`this.gl`) is available and valid when `end()` is called.
- The `ensureProgram` method uses hardcoded GLSL shaders (`VS`, `FS`); modifying the rendering logic requires updating these strings.

## Configuration
No configuration.
