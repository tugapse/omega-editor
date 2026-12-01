## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **scene-stats.spec** | [src/editor/scene/scene-stats.spec.ts](/src/editor/scene/scene-stats.spec.ts) |

This component serves as a unit test suite for the `sceneStats` and `compactCount` utilities, which are responsible for calculating and formatting performance statistics related to a game scene. It verifies that the statistics correctly account for various scene elements, such as entities, meshes, and drawn instances, while correctly ignoring inactive or transient objects.

It functions as a testing harness, ensuring the reliability of the data aggregation logic found in [./scene-stats.ts](/src/editor/scene/scene-stats.ts). By testing edge cases like null input and complex object structures, it validates the integrity of the scene data processing pipeline before deployment.

## 2. Public API & Interfaces
This file contains no public exports.

## 3. Implementation Details & Side Effects
- **Core Logic:** The file contains three primary test cases: one verifying that `sceneStats(null)` returns zero counts; a comprehensive test case that constructs a mock scene containing various entity types (active, inactive, transient, instanced) to verify the aggregation logic of `sceneStats`; and a test case verifying the string formatting capabilities of `compactCount` for various numerical inputs.
- **Side Effects:** None. The code executes isolated unit tests against mock objects and functions.
- **Error Handling:** The tests assert expected outcomes rather than explicitly handling runtime exceptions, relying on the underlying functions to behave deterministically.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** [omega-game-engine](/omega-game-engine.md), [./scene-stats](/src/editor/scene/scene-stats.ts)