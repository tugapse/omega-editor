## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **camera-preview.spec.ts** | [src/editor/behaviours/scene-editor/camera-preview.spec.ts](/src/editor/behaviours/scene-editor/camera-preview.spec.ts) |

This file serves as a unit test suite for the `previewRect` function, which is responsible for calculating the dimensions and position of a camera preview area within a scene editor interface. It validates the geometric constraints and scaling logic applied to this preview rectangle based on viewport size and aspect ratio.

This component functions as a test harness, ensuring the correctness of the logic implemented in the module imported from `./camera-preview`. It validates the behavior of the core calculation logic before it is integrated into the broader UI rendering pipeline managed by components like [CameraPreview](/src/editor/behaviours/scene-editor/camera-preview.md).

## 2. Public API & Interfaces
This file contains no public exports.

## 3. Implementation Details & Side Effects
- **Core Logic:** The file executes several test cases using the `describe` and `it` blocks. Each test calls `previewRect` with specific viewport dimensions (width, height) and aspect ratios (e.g., 16/9, 9/16) to assert that the returned object adheres to predefined geometric rules, such as corner placement, maximum width limits, or height constraints.
- **Side Effects:** None. The code exclusively performs synchronous function calls and assertions within a testing framework context.
- **Error Handling:** The tests explicitly check for `null` return values when the viewport is too small, indicating a defined failure or invalid state condition handled by the tested function.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** [./camera-preview](/src/editor/behaviours/scene-editor/camera-preview.ts)