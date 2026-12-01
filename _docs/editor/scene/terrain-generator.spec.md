## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **terrain-generator.spec** | [src/editor/scene/terrain-generator.spec.ts](/src/editor/scene/terrain-generator.spec.ts) |

This component serves as a comprehensive unit test suite for the `terrain-generator` module and related terrain editing behaviours. Its primary responsibility is to validate the correctness and expected behavior of functions like `reliefFrom`, `withPreset`, `formatReliefValue`, and biome manipulation functions such as `setBiome` and `toggleBiomeLayer`.

It acts as a critical integration and validation layer within the editor's scene management architecture. By testing these functions against known inputs and expected outputs, it ensures that terrain generation, preset application, and biome layering operate as designed before being used by higher-level systems like the [TerrainBehaviour](/src/editor/scene/terrain-generator.ts).

## 2. Public API & Interfaces
This file contains no public exports.

## 3. Implementation Details & Side Effects
- **Core Logic:** The file executes a series of isolated tests using a `describe`/`it` structure. These tests verify data transformation logic (e.g., checking if `reliefFrom` correctly parses inputs), state mutation logic (e.g., verifying biome ordering after `setBiome`), and utility function correctness (e.g., confirming `wheelBrushSize` calculations).
- **Side Effects:** None. The code is purely for testing and does not interact with the external environment during execution.
- **Error Handling:** The tests assert expected outcomes, implicitly handling potential errors by failing the test suite if assertions are not met.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** [omega-game-engine](/src/editor/scene/terrain-generator.ts), [@editor/behaviours/scene-editor/terrain-edit.behaviour](/src/editor/behaviours/scene-editor/terrain-edit.behaviour)