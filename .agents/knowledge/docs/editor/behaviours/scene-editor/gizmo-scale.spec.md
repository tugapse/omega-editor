## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| gizmoScreenScale | [editor/behaviours/scene-editor/gizmo-scale.spec.ts](/editor/behaviours/scene-editor/gizmo-scale.spec.ts) |

This component serves as a unit test suite for the `gizmoScreenScale` function, ensuring that the scaling logic correctly adjusts the perceived size of a gizmo based on its distance from the camera. Its primary responsibility is to validate the mathematical relationship between world-space size, camera parameters (like Field of View), and screen-space representation.

This file acts as a testing utility, not a runtime component. It validates the behavior of the `gizmoScreenScale` function, which is likely part of the core gizmo interaction logic found in [editor/behaviours/scene-editor/gizmo-scale.spec.md](/editor/behaviours/scene-editor/gizmo-scale.spec.md). It relies on mock or instantiated engine components like `Camera` to simulate rendering environments.

## 2. Public API & Interfaces
This file contains no public exports.

## 3. Implementation Details & Side Effects
- **Core Logic:** The tests verify two main scenarios: first, that the calculated scale factor increases proportionally with the distance from the camera, maintaining a constant on-screen size; and second, that the function returns a default scale of 1 when essential inputs (like camera or viewport size) are null or zero.
- **Side Effects:** None. This file executes tests and assertions, which do not modify external state.
- **Error Handling:** The tests implicitly check for expected behavior under null/zero inputs, asserting a return value of 1 in those edge cases.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine`
- **Internal:** [editor/behaviours/scene-editor/gizmo-scale.spec.ts](/editor/behaviours/scene-editor/gizmo-scale.spec.ts) (via import of `./gizmos-behaviour`)
