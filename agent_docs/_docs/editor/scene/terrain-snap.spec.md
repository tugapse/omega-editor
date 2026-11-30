## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **terrain-snap.spec** | [src/editor/scene/terrain-snap.spec.ts](/src/editor/scene/terrain-snap.spec.ts) |

This component serves as a unit test suite for the terrain snapping and placement logic defined in `terrain-snap.ts`. Its primary responsibility is to validate the geometric calculations and behavioral interactions when placing, positioning, and stitching together terrain chunks within the game engine environment. It ensures that terrain entities adhere to predictable spatial rules, such as centering on the origin or aligning precisely at shared edges.

Architecturally, this file functions as a testing layer that interacts heavily with core engine services. It instantiates `SceneEntity` and `TerrainBehaviour` to simulate terrain placement scenarios, verifying the output of utility functions like `centredPosition`, `placeBeside`, `snapPosition`, and `stitchTerrain` against expected geometric outcomes.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `box` | Function | Helper function to create a bounding box object defined by corner coordinates (x0, z0, x1, z1). |
| `terrainEntity` | Function | Creates and configures a `SceneEntity` equipped with a `TerrainBehaviour`, initializing its height map based on a provided height function. |
| `centredPosition` | Function | Calculates the centered position for a given terrain grid structure. |
| `placeBeside` | Function | Determines the position for a new terrain chunk placed adjacent to a specified existing terrain chunk. |
| `placeNewTerrain` | Function | Places a new terrain entity relative to a list of existing terrain entities and initiates the stitching process. |
| `snapPosition` | Function | Calculates the adjusted position of a point or entity, snapping it to the nearest valid edge of a set of existing terrain chunks within a specified tolerance. |
| `stitchTerrain` | Function | Merges the height data of a target terrain chunk with one or more neighboring terrain chunks along a shared edge. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The tests implement various geometric scenarios: calculating the center point of a grid, determining adjacent placement locations, snapping coordinates to the nearest grid boundary, and merging height maps between adjacent terrains. The `terrainEntity` function constructs a terrain object by iterating over a grid and applying a height function to populate the height array.
- **Side Effects:** The code simulates engine behavior by instantiating `SceneEntity` and `TerrainBehaviour`, which implies interaction with the engine's internal state management, although the tests themselves are isolated unit tests.
- **Error Handling:** No explicit error handling logic is present in the test definitions; assertions are used to verify expected outcomes.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** [omega-game-engine](/omega-game-engine.md)