## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **terrain-generator.spec** | [src/editor/scene/terrain-generator.spec.ts](/src/editor/scene/terrain-generator.spec.ts) |

This component serves as a comprehensive unit and integration test suite for the `terrain-generator` module and related terrain editing utilities. Its primary responsibility is to validate the correctness of functions related to relief generation, biome manipulation, and terrain preview rendering against expected behaviors.

It functions as a testing layer within the application architecture, ensuring that core terrain generation logic—such as applying presets, managing biome boundaries, and calculating heightmaps—behaves deterministically and correctly across various edge cases before being integrated into the main editor workflow.

## 2. Public API & Interfaces
This file contains no public exports.

## 3. Implementation Details & Side Effects
- **Core Logic:** The file executes a series of `describe` and `it` blocks to test specific functionalities. Tests cover: validating default relief parameters (`reliefFrom`), applying and recognizing terrain presets (`withPreset`, `matchingReliefPreset`), ensuring preset settings adhere to defined ranges, formatting relief values (`formatReliefValue`), managing biome lists (ordering, adding, removing via `setBiome`, `addBiome`, `removeBiome`), toggling biome layers (`toggleBiomeLayer`), generating visual previews (`reliefPreview`), calculating brush sizes (`wheelBrushSize`), and determining free cells and ray intersections on a terrain grid (`freeCells`, `freeCellOnRay`).
- **Side Effects:** None. The code exclusively performs assertions against pure functions and data structures.
- **Error Handling:** The tests implicitly test for expected null returns (e.g., `freeCellOnRay` returning `null` when no hit occurs) rather than explicit try/catch blocks.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** [omega-game-engine](/omega-game-engine.md), [@editor/behaviours/scene-editor/terrain-edit.behaviour](/editor/behaviours/scene-editor/terrain-edit.behaviour.md), [./terrain-generator](/./terrain-generator.md)