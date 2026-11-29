## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **terrain-generator.spec** | [src/editor/scene/terrain-generator.spec.ts](/src/editor/scene/terrain-generator.spec.ts) |

This file serves as a comprehensive unit test suite for the terrain generation and editing logic within the editor. Its primary responsibility is to validate the correctness of functions related to terrain data manipulation, including applying presets, formatting relief values, generating visual previews, and calculating brush sizes. It ensures that the core mathematical and structural aspects of terrain generation behave as expected under various conditions.

This component functions as a testing harness, validating the public interfaces exposed by modules like [terrain-generator](/src/editor/scene/terrain-generator.ts) and behaviours found in [terrain-edit.behaviour](/src/editor/behaviours/scene-editor/terrain-edit.behaviour.ts). It verifies that the terrain data structures correctly handle default values, preset overrides, and geometric calculations required for rendering and editing within the engine.

## 2. Public API & Interfaces
This file contains no public exports.

## 3. Implementation Details & Side Effects
- **Core Logic:** The file executes several `describe` and `it` blocks to test specific functionalities. These tests verify: 1) `reliefFrom` correctly parses partial terrain data against `RELIEF_DEFAULT`; 2) `withPreset` correctly merges presets while preserving specific values like `seed`; 3) structural integrity checks ensure all expected fields exist within presets; 4) `formatReliefValue` correctly formats numerical inputs based on field definitions; 5) `reliefPreview` generates an opaque RGBA buffer based on height ranges; 6) `wheelBrushSize` calculates brush dimensions based on input parameters; and 7) `freeCells` and `freeCellOnRay` correctly identify adjacent, accessible terrain cells and perform raycasting against them.
- **Side Effects:** None. The code is entirely composed of unit tests and assertions.
- **Error Handling:** The tests assert expected behavior, including checking for `null` returns when raycasting fails (`freeCellOnRay(...)toBeNull()`).

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:**
    - [omega-game-engine](/src/editor/scene/terrain-generator.ts) (via `TerrainBehaviour`)
    - [@editor/behaviours/scene-editor/terrain-edit.behaviour](/src/editor/behaviours/scene-editor/terrain-edit.behaviour.ts)