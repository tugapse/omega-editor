## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TerrainFactory | /editor/scene/terrain-factory.ts |

This component is responsible for the creation, planning, and instantiation of terrain geometry within the game engine. It provides mechanisms to generate terrain from static heightmap data (loaded from files) or to construct entirely new, flat terrain structures based on user-defined parameters. Its primary role is to translate abstract height data or geometric specifications into concrete, renderable `TerrainGrid` objects that can be used by the engine's rendering pipeline.

Architecturally, this file acts as a factory and service layer for terrain generation. It interfaces with core engine types like `TerrainGrid`, `TerrainSettings`, and `SceneEntity` (imported from `omega-game-engine`). It manages the complex logic of resampling, scaling, and setting height ranges, ensuring that the generated terrain conforms to engine constraints, such as the `MAX_HEIGHTMAP_CHUNKS` limit.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `LoadedHeightmap` | Interface | Defines the structure holding a heightmap (`Heightmap`), its bit depth (`bits`), and source file name (`fileName`). |
| `HeightmapTerrainOptions` | Interface | Configuration options for converting a heightmap into terrain, including dimensions and height scaling parameters. |
| `HeightmapTerrainPlan` | Interface | The resulting plan detailing the `TerrainSettings` and chunk counts (`chunksX`, `chunksZ`) derived from a heightmap. |
| `defaultHeightmapOptions` | Function | Generates default `HeightmapTerrainOptions` based on a provided `LoadedHeightmap`. |
| `planHeightmapTerrain` | Function | Calculates the optimal chunk dimensions (`chunksX`, `chunksZ`) and associated `TerrainSettings` for a heightmap based on provided options. |
| `heightmapGrid` | Function | Creates a complete `TerrainGrid` by applying the heightmap data to the calculated plan and adjusting the height range for brush editing. |
| `NewTerrainOptions` | Interface | Configuration for creating a new, flat terrain, specifying chunk size, resolution, and chunk counts. |
| `NEW_TERRAIN_DEFAULT` | Constant | Default configuration object for creating a new terrain. |
| `NEW_TERRAIN_CHUNK_SIZES` | Constant | Array listing supported chunk sizes for new terrain. |
| `NEW_TERRAIN_RESOLUTIONS` | Constant | Array listing supported resolutions for new terrain. |
| `clampNewTerrain` | Function | Validates and clamps input `NewTerrainOptions` against predefined engine limits (`MAX_NEW_TERRAIN_SIDE`, `MAX_NEW_TERRAIN_CHUNKS`). |
| `newTerrainGrid` | Function | Constructs a `TerrainGrid` initialized with flat geometry based on clamped `NewTerrainOptions`. |
| `createTerrainEntity` | Function | Instantiates a `SceneEntity` and attaches a `TerrainBehaviour` using either a pre-existing `TerrainGrid` or derived settings. |
| `rebuildTerrain` | Function | Replaces the blocks of an existing `TerrainBehaviour` with those from a new `TerrainGrid`, preserving other terrain properties like caves and history. |
| `loadHeightmapFile` | Function | Asynchronously reads a file, determining if it is a 16-bit raw file or an 8-bit image, and converts it into a `LoadedHeightmap`. |
| `pickHeightmapFile` | Function | Prompts the user via a file input dialog to select a heightmap file, returning the selected `File` object or `null`. |
| `heightmapSources` | Constant | A `WeakMap` used to store the associated `LoadedHeightmap` and `HeightmapTerrainOptions` for each `TerrainBehaviour` instance during a session. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The functions implement geometric calculations for terrain planning, such as determining aspect ratios and scaling chunk counts to fit within a maximum limit (`MAX_HEIGHTMAP_CHUNKS`). For heightmap loading, it dynamically checks file extensions to determine the correct decoding path (16-bit raw vs. 8-bit image processing). Flat terrain generation uses clamping logic to ensure input parameters adhere to predefined safe limits.
- **Side Effects:**
    - `loadHeightmapFile`: Reads data from the provided `File` object (filesystem/browser API interaction).
    - `pickHeightmapFile`: Interacts with the browser's file input dialog (DOM manipulation).
    - `heightmapGrid`: Calls `importHeightmap`, which likely involves rendering/data manipulation within the engine context.
    - `createTerrainEntity`: Instantiates and modifies engine objects (`SceneEntity`, `TerrainBehaviour`).
- **Error Handling:** `loadHeightmapFile` throws an `Error` if a raw file is detected but lacks sufficient height data (`map.width < 2`).

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `File`, `Uint8Array`, `ImageBitmap`, `CanvasRenderingContext2D` (Browser APIs).
- **Internal:** [omega-game-engine](/omega-game-engine.md)