## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| CameraPreview | [src/editor/behaviours/scene-editor/camera-preview.ts](/src/editor/behaviours/scene-editor/camera-preview.ts) |

This component is responsible for rendering a real-time preview of what a selected camera sees within the scene editor interface. It achieves this by instructing the camera to render its output into a dedicated render texture (`PREVIEW_TEXTURE`) during the scene rendering cycle, rather than displaying it on the main viewport.

It acts as a specialized rendering service within the scene editor subsystem. It manages the lifecycle of the preview rendering process—setting up the camera's target texture before rendering (`begin`) and restoring the camera's original settings and drawing the final preview texture onto the editor canvas after rendering (`end`).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `PREVIEW_TEXTURE` | Constant | String identifier used as the target name for the camera's preview render texture. |
| `PreviewRect` | Interface | Defines the bounding box (x, y, width, height) in canvas pixels where the preview image should be drawn. |
| `previewRect` | Function | Calculates the appropriate `PreviewRect` based on canvas dimensions, aspect ratio, and margin, returning `null` if dimensions are too small. |
| `CameraPreview` | Class | Manages the setup, rendering, and teardown of the camera preview functionality. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `CameraPreview` class uses WebGL to manage a rendering pipeline. The `begin` method modifies the selected `Camera` entity to render into `PREVIEW_TEXTURE` at a calculated size. The `end` method restores the camera's original settings and then calls `draw` to render the resulting texture onto the canvas using a custom shader program. The `draw` method utilizes WebGL state management (viewport, scissor test, depth/blend disabling) to correctly place the preview image.
- **Side Effects:** Mutates the state of the `Camera` entity by temporarily changing its `targetTexture`, `targetWidth`, and `targetHeight`. It also interacts directly with the WebGL context (`this.gl`) to create, compile, and use shaders, and to manage framebuffers and textures.
- **Error Handling:** The `ensureProgram` method includes checks for shader compilation and program linking errors, logging warnings to the console if failures occur and returning `null` if the program cannot be successfully initialized.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** [omega-game-engine](/omega-game-engine.md)