## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **scene-stats.spec** | [editor/scene/scene-stats.spec.ts](/editor/scene/scene-stats.spec.ts) |

This component serves as a unit test suite for the `sceneStats` and `compactCount` utilities. Its primary responsibility is to validate the correctness of these functions by simulating various scene configurations and asserting expected statistical outputs. It ensures that the scene statistics calculation correctly accounts for active entities, meshes, triangles, and instances while ignoring transient or inactive components.

This file functions as a testing harness within the application's quality assurance layer. It relies on the logic provided by [editor/scene/scene-stats.ts](/editor/scene/scene-stats.ts) to perform its checks. It interacts with mock implementations of engine components like `Scene`, `SceneEntity`, `MeshRendererBehaviour`, and `InstancedMeshRendererBehaviour` to create isolated test environments.

## 2. Public API & Interfaces
This file contains no public exports.

## 3. Implementation Details & Side Effects
- **Core Logic:** The file uses the `describe` and `it` functions from a testing framework to define test cases. It instantiates mock objects representing a `Scene` and various `SceneEntity` types to test the behavior of `sceneStats` and `compactCount`.
- **Side Effects:** None. The code operates entirely within a controlled testing environment using mocks and assertions.
- **Error Handling:** The tests assert expected outcomes (e.g., `expect(sceneStats(null).triangles).toBe(0)`), implicitly handling null or invalid inputs by checking for zero values.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** [omega-game-engine](/omega-game-engine.md)
