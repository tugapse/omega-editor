## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| scene-icons.spec.ts | [editor/behaviours/scene-editor/scene-icons.spec.ts](/editor/behaviours/scene-editor/scene-icons.spec.ts) |

This component serves as a unit test suite for the scene icon logic within the application. Its primary responsibility is to validate the correctness of functions like `hasSceneIcon`, `iconAt`, and `frustumCorners`, ensuring that different types of entities (like cameras, lights, and standard scene entities) are correctly identified for icon representation.

This file acts as a testing harness, validating the behavior of the core scene icon utilities imported from [editor/behaviours/scene-editor/scene-icons.ts](/editor/behaviours/scene-editor/scene-icons.ts). It confirms that the rendering and interaction logic, such as determining which icon is closest to a click point, functions as expected within the broader scene management system.

## 2. Public API & Interfaces
This file contains no public exports.

## 3. Implementation Details & Side Effects
- **Core Logic:** The file contains multiple `describe` blocks housing `it` tests. These tests execute specific scenarios: checking which entity types qualify for an icon, simulating a click event to find the nearest icon, and mathematically verifying the geometric properties of a camera's frustum corners.
- **Side Effects:** None. The code exclusively uses assertion libraries (`expect`) to verify expected outcomes based on input parameters.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix`
- **Internal:** [omega-game-engine](/omega-game-engine.md)
