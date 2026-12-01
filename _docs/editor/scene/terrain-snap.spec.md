## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **terrain-snap.spec** | [src/editor/scene/terrain-snap.spec.ts](/src/editor/scene/terrain-snap.spec.ts) |

This component serves as a comprehensive unit and integration test suite for the terrain snapping and stitching logic defined in `terrain-snap`. Its primary responsibility is to verify that spatial operations—such as centering terrain chunks, placing new terrain adjacent to existing structures, snapping edges to precise grid locations, and blending terrain heights—behave correctly according to geometric and game engine rules.

It acts as a critical validation layer within the engine's scene management architecture. By testing functions like `centredPosition`, `placeBeside`, `snapPosition`, and `stitchTerrain`, it ensures that the spatial relationships between different instances of `TerrainBehaviour` are robust before they are integrated into the main scene graph managed by `omega-game-engine`.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `box` | Function | Creates a bounding box object defined by two corner points (x0, z0) and (x1, z1). |
| `terrainEntity` | Function | Instantiates a `SceneEntity` and applies a `TerrainBehaviour` to it, initializing the terrain height map based on a provided height function. |
| `centredPosition` | Function | Calculates the expected centered position for a given collection of terrain chunks. |
| `grid` | Function | Helper function to create a `TerrainBehaviour` instance containing a specified number of terrain chunks in an NxM grid. |
| `placeBeside` | Function | Determines the correct placement coordinates for a new terrain chunk relative to a set of existing terrain chunks. |
| `snapPosition` | Function | Calculates the adjusted position of a terrain chunk, snapping its edge to the nearest defined edge of a neighboring terrain chunk if within a specified tolerance. |
| `stitchTerrain` | Function | Blends the height data between two terrain behaviours along a shared edge, ensuring continuity. |
| `placeNewTerrain` | Function | Positions a new terrain entity adjacent to a list of existing terrain entities and initiates the stitching process. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The tests implement various scenarios to validate geometric calculations. `centredPosition` uses grid dimensions to determine the origin offset. `snapPosition` employs distance checks against neighboring bounding boxes to decide if snapping occurs. `stitchTerrain` performs height interpolation between adjacent grid points of two terrain behaviours.
- **Side Effects:** The code primarily executes in a testing environment, simulating engine behavior. It instantiates `SceneEntity` and `TerrainBehaviour` objects, which internally manage state (like `transform` and `grid` data), but it does not interact with external systems like the network or filesystem during the execution of the tests themselves.
- **Error Handling:** The tests rely on `expect` assertions to validate expected outcomes; no explicit try/catch blocks are present in the test logic itself.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** [omega-game-engine](/omega-game-engine.md)