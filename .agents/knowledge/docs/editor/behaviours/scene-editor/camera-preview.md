## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| CameraPreview | /editor/behaviours/scene-editor/camera-preview.ts |

This component is responsible for rendering a small, real-time preview of what a selected camera sees within the main scene view. It achieves this by instructing the selected camera to render its output into a dedicated render texture (`PREVIEW_TEXTURE`) during the scene rendering cycle, which is then captured and drawn into a specific corner of the editor viewport.

It functions as a specialized rendering utility within the editor framework. It interfaces with the core engine components, specifically utilizing `Camera` and `SceneEntity` types, to manage the lifecycle of the preview rendering process, fitting into the editor's view management and rendering pipeline alongside other components like [main.md](/main.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `PreviewRect` | Interface | Defines the bounding box parameters (x, y, width, height) for the preview display in canvas pixels. |
| `previewRect` | Function | Calculates the optimal position and size for the preview rectangle based on canvas dimensions, aspect ratio, and margin. Returns `null` if dimensions are too small. |
| `CameraPreview` | Class | Manages the lifecycle of the camera preview rendering, including setup, execution hooks (`begin`/`end`), and resource cleanup. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `CameraPreview` class manages two main phases: `begin` sets up the selected camera to render into the preview texture and calculates the target rectangle; `end` restores the camera's original rendering settings and then uses a custom WebGL shader program to draw the captured texture onto the screen at the calculated rectangle. The `ensureProgram` method compiles and links the necessary Vertex and Fragment shaders.
- **Side Effects:** Interacts heavily with the WebGL context (`gl`), performing framebuffer binding, viewport manipulation, texture binding, and shader program execution. It modifies the state of the `Camera` object by temporarily setting its `targetTexture`, `targetWidth`, and `targetHeight`.
- **Error Handling:** The shader compilation and program linking process includes checks for `COMPILE_STATUS` and `LINK_STATUS`, logging warnings to the console if compilation or linking fails.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine` (used for `Camera`, `Resources`, `SceneEntity`).
- **Internal:** None explicitly imported from the MANIFEST.
