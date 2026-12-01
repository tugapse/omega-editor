## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **scene-icons.spec.ts** | [src/editor/behaviours/scene-editor/scene-icons.spec.ts](/src/editor/behaviours/scene-editor/scene-icons.spec.ts) |

This component serves as a unit test suite for the scene icon logic within the editor. Its primary responsibility is to validate the behavior of functions like `hasSceneIcon`, `iconAt`, and `frustumCorners`, ensuring that specific engine components (like `Camera` and `Light`) are correctly identified as having an icon, while generic entities are not. It also tests the geometric calculations related to camera frustums and the color conversion logic in `lightColor`.

This file functions as a testing utility layer, validating the correctness of core scene interaction and rendering helper functions. It relies on the core types and utilities provided by the engine, such as `Camera`, `Light`, and `SceneEntity` from [omega-game-engine](/omega-game-engine.md), and the specific icon logic from [./scene-icons](/editor/behaviours/scene-editor/scene-icons.md).

## 2. Public API & Interfaces
This file contains no public exports.

## 3. Implementation Details & Side Effects
- **Core Logic:** The code executes several distinct test suites using `describe` blocks. One suite verifies icon presence for specific engine classes. Another tests the proximity-based selection logic of `iconAt` given a set of icon coordinates. A third tests the geometric properties of the camera's frustum corners, verifying their position relative to the camera's forward vector and the expected aspect ratio. The final suite tests the `lightColor` function's conversion of internal `Color` objects to an RGB string representation.
- **Side Effects:** None. The code is purely for testing and does not interact with the network, filesystem, or global state outside of the testing framework's execution context.
- **Error Handling:** The tests rely on assertions (`expect`) to determine success or failure, which is the standard mechanism for unit testing error detection.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix`
- **Internal:** [omega-game-engine](/omega-game-engine.md)