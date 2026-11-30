## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **scene-stats.spec** | [src/editor/scene/scene-stats.spec.ts](/src/editor/scene/scene-stats.spec.ts) |

This component serves as a unit test suite for the `sceneStats` and `compactCount` utility functions, ensuring they correctly calculate and format statistics derived from a game scene structure. It verifies edge cases such as handling null inputs, correctly filtering inactive or transient entities, and accurately aggregating mesh, instance, and triangle counts.

Architecturally, this file resides within the testing layer of the engine, validating the data aggregation logic provided by the core scene statistics utilities found in [src/editor/scene/scene-stats.ts](/src/editor/scene/scene-stats.ts). It relies on mocked engine components like `Scene` and `SceneEntity` to simulate a runtime environment for testing.

## 2. Public API & Interfaces
This file contains no public exports.

## 3. Implementation Details & Side Effects
- **Core Logic:** The tests execute several scenarios: checking the null input case for `sceneStats`, simulating a complex scene setup by manually constructing entities and behaviors (including `MeshRendererBehaviour` and `InstancedMeshRendererBehaviour`), and asserting the resulting counts. It also tests `compactCount` against various numerical inputs to ensure correct string formatting (e.g., 'k' or 'M' suffixes).
- **Side Effects:** None. The code is entirely contained within unit tests and uses mock objects.
- **Error Handling:** Standard assertion failures (`expect`) are used to verify expected outcomes; no explicit try/catch blocks are present.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** [omega-game-engine](/omega-game-engine.md), [./scene-stats](/src/editor/scene/scene-stats.ts.md)