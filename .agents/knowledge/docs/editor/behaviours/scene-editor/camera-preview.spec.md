## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **camera-preview.spec.ts** | [editor/behaviours/scene-editor/camera-preview.spec.ts](/editor/behaviours/scene-editor/camera-preview.spec.ts) |

This component serves as a test suite for the `previewRect` function, ensuring that the calculation of the camera preview rectangle adheres to specific geometric constraints within a given viewport. It validates positioning, aspect ratio scaling, and boundary conditions for the preview area.

This file functions as a unit test layer, verifying the correctness of the logic found in the `camera-preview` module. It relies on the exported `previewRect` function from the sibling module, which is crucial for rendering UI elements correctly within the scene editor context.

## 2. Public API & Interfaces
This file contains no public exports.

## 3. Implementation Details & Side Effects
- **Core Logic:** The file executes several test cases using a testing framework (implied by `describe` and `it`). It calls the `previewRect` function with varying viewport dimensions and aspect ratios to assert specific output properties (x, y, width, height) or null return values.
- **Side Effects:** None. The code performs pure function testing.
- **Error Handling:** None. The tests assert expected behavior, including checking for a `null` return value in edge cases.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** [./camera-preview](/editor/behaviours/scene-editor/camera-preview.ts)
