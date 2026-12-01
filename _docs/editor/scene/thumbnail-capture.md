## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| Thumbnail Capture Utilities | [src/editor/scene/thumbnail-capture.ts](/src/editor/scene/thumbnail-capture.ts) |

This component provides utility functions for capturing and processing visual representations (thumbnails) of scenes or prefabs. Its primary responsibility is to calculate the correct cropping area required to fit a source image into a fixed aspect ratio (16:9) without distortion, and subsequently to render and export that cropped section as a JPEG Blob.

This module acts as a low-level utility service within the editor's rendering pipeline. It is responsible for the final output stage of visual capture, taking a rendered canvas element and producing a standardized, compressed image artifact, which is crucial for UI elements like scene previews or asset thumbnails.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `THUMBNAIL_WIDTH` | Constant | Defines the target width (480) for generated thumbnails. |
| `THUMBNAIL_HEIGHT` | Constant | Defines the target height (270) for generated thumbnails. |
| `coverRect` | Function | Calculates the coordinates and dimensions (`x`, `y`, `w`, `h`) on a source image that, when scaled, perfectly fills the target dimensions (`width`, `height`) without stretching. |
| `captureCanvas` | Function | Captures the content of an `HTMLCanvasElement` or `OffscreenCanvas`, crops it according to the `coverRect` logic, and returns a `Promise` resolving to a JPEG `Blob`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `coverRect` function determines the necessary scaling factor by comparing the target dimensions against the source dimensions, ensuring the resulting scaled area covers the entire target area. `captureCanvas` then creates a new, fixed-size canvas, draws the calculated cropped region from the source onto this new canvas, and asynchronously converts the result to a JPEG Blob.
- **Side Effects:** Interacts with the browser's DOM environment by creating and manipulating `HTMLCanvasElement` instances and accessing the `document` object.
- **Error Handling:** `captureCanvas` returns `Promise.resolve(null)` if the source canvas lacks dimensions or if the execution environment lacks a `document` object, providing a graceful fallback for invalid inputs.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `Math` (built-in).
- **Internal:** None.