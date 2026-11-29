## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **terrain-factory.spec** | [src/editor/scene/terrain-factory.spec.ts](/src/editor/scene/terrain-factory.spec.ts) |

This component serves as a comprehensive unit test suite for the terrain generation and planning logic found in `terrain-factory`. Its primary responsibility is to validate that functions like `planHeightmapTerrain`, `heightmapGrid`, and `clampNewTerrain` correctly handle various input geometries, scaling factors, and boundary conditions when creating terrain data structures.

It acts as a critical integration test layer within the editor's scene management pipeline. By testing the behaviors of `terrain-factory`, it ensures that the transition from raw heightmap data to structured, chunked, and usable terrain grids—which are essential for rendering and sculpting in the editor—is robust and predictable.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ramp(width: number, height: number): Heightmap` | Function | Generates a `Heightmap` object where height values ramp linearly from 0 (black) to 65535 (white) across the width dimension. |
| `planHeightmapTerrain(heightmap: Heightmap, options: { width: number, minHeight: number, maxHeight: number, smooth: boolean }): { chunksX: number, chunksZ: number, settings: { resolution: number, size: number, heightRange: [number, number] } }` | Function | Calculates the necessary chunk dimensions (`chunksX`, `chunksZ`) and settings for a terrain grid based on the input `Heightmap` and configuration `options`. |
| `heightmapGrid(loaded: LoadedHeightmap, options: { width: number, minHeight: number, maxHeight: number, smooth: boolean }): TerrainGrid` | Function | Converts a loaded `LoadedHeightmap` into a structured `TerrainGrid` instance, calculating vertex heights based on the provided options. |
| `newTerrainGrid(options: { chunkSize: number, resolution: number, chunksX: number, chunksZ: number }): TerrainGrid` | Function | Creates a new, empty `TerrainGrid` instance based on specified chunk and resolution parameters. |
| `clampNewTerrain(options: { chunkSize: number, resolution: number, chunksX: number, chunksZ: number }): { chunkSize: number, resolution: number, chunksX: number, chunksZ: number }` | Function | Validates and adjusts terrain creation options, ensuring `chunkSize`, `resolution`, and chunk counts adhere to predefined limits (`MAX_NEW_TERRAIN_CHUNKS`). |

## 3. Implementation Details & Side Effects
- **Core Logic:** The tests primarily execute functions to verify mathematical transformations (e.g., linear interpolation in `ramp`), dimensional calculations (e.g., chunk sizing in `planHeightmapTerrain`), and boundary constraint enforcement (e.g., in `clampNewTerrain`). The `heightmapGrid` function maps pixel data to vertex heights within the grid structure.
- **Side Effects:** None. The component is purely for testing and does not interact with external systems.
- **Error Handling:** The tests assert expected outcomes based on input constraints, implicitly verifying that the underlying functions handle invalid or extreme inputs according to their defined logic (e.g., clamping values).

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `Uint16Array` (Standard JavaScript/TypeScript type).
- **Internal:** [omega-game-engine](/omega-game-engine.md)