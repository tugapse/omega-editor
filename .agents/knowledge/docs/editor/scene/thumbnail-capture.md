## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **thumbnail-capture** | [editor/scene/thumbnail-capture.ts](/editor/scene/thumbnail-capture.ts) |

This component provides utility functions for generating standardized thumbnail images from rendering canvases. Its primary responsibility is to calculate the correct cropping region to ensure the resulting thumbnail perfectly fills the target aspect ratio (16:9) without distortion, and then to perform the actual image capture and encoding process.

This module functions as a low-level utility service within the application's rendering pipeline. It is used by higher-level components responsible for scene or prefab serialization, such as those found in [editor/scene/thumbnail-capture.md](/editor/scene/thumbnail-capture.md), to generate preview assets.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `THUMBNAIL_WIDTH` | Constant | The fixed width (480) used for generated thumbnails. |
| `THUMBNAIL_HEIGHT` | Constant | The fixed height (270) used for generated thumbnails. |
| `coverRect` | Function | Calculates the coordinates and dimensions of a rectangular region within a source image that, when scaled to the target size, completely covers the target area without stretching. |
| `captureCanvas` | Function | Captures the content of a given HTMLCanvasElement or OffscreenCanvas, crops it according to the aspect ratio rules, and returns it as a JPEG Blob. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `coverRect` function determines the necessary scaling factor by comparing the target dimensions against the source dimensions, ensuring the largest required scale is used. `captureCanvas` then creates a new, fixed-size canvas, draws the calculated cropped region from the source onto this new canvas, and finally converts the resulting canvas content into a JPEG Blob.
- **Side Effects:** Interacts with the browser's DOM (`document.createElement('canvas')`) and relies on canvas rendering APIs.
- **Error Handling:** `captureCanvas` returns `Promise.resolve(null)` if the source canvas lacks dimensions or if the execution environment is not a browser (`typeof document === 'undefined'`). It also returns `null` if the 2D context cannot be obtained.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** None.
