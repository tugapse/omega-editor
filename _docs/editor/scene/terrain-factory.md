## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TerrainFactory | [src/editor/scene/terrain-factory.ts](/src/editor/scene/terrain-factory.ts) |

This component is responsible for the creation, planning, and construction of terrain geometry, supporting both procedurally generated flat terrain and terrain derived from external heightmap files. It handles the complex logic of translating raw height data (from files or abstract settings) into structured, renderable `TerrainGrid` objects that can be used by the engine's scene entities.

It functions as a core service layer within the editor's scene management architecture. It bridges the gap between raw input data (like `File` objects or simple configuration parameters) and the engine's concrete rendering structures, such as `TerrainGrid` and `SceneEntity`. It relies heavily on engine primitives like `TerrainSettings` and `TerrainBehaviour` from [omega-game-engine](/omega-game-engine.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `LoadedHeightmap` | Interface | Defines the structure for a heightmap loaded from a file, including the map data, bit depth, and original filename. |
| `HeightmapTerrainOptions` | Interface | Specifies parameters for converting a heightmap into terrain, including width, height range limits, and smoothing preference. |
| `HeightmapTerrainPlan` | Interface | Contains the final configuration derived from a heightmap, detailing terrain settings and chunk dimensions. |
| `MAX_HEIGHTMAP_CHUNKS` | Constant | A constant defining the maximum allowed product of chunks in a heightmap terrain. |
| `defaultHeightmapOptions` | Function | Generates default `HeightmapTerrainOptions` based on a provided `LoadedHeightmap`. |
| `planHeightmapTerrain` | Function | Calculates the optimal chunk dimensions (`chunksX`, `chunksZ`) and associated `TerrainSettings` for a heightmap based on given options. |
| `heightmapGrid` | Function | Creates a complete `TerrainGrid` by applying the heightmap data to a grid structure, adjusting the height range for brush editing. |
| `NewTerrainOptions` | Interface | Defines parameters for creating a new, flat terrain, including chunk size, resolution, and chunk counts. |
| `NEW_TERRAIN_DEFAULT` | Constant | Default configuration object for creating a new flat terrain. |
| `NEW_TERRAIN_CHUNK_SIZES` | Constant | Array listing supported chunk sizes for new terrain generation. |
| `NEW_TERRAIN_RESOLUTIONS` | Constant | Array listing supported resolutions for new terrain generation. |
| `MAX_NEW_TERRAIN_SIDE` | Constant | The maximum allowed number of blocks along one side for a new terrain. |
| `MAX_NEW_TERRAIN_CHUNKS` | Constant | The maximum allowed product of chunks for a new terrain. |
| `clampNewTerrain` | Function | Validates and clamps input `NewTerrainOptions` against predefined maximums and supported discrete values. |
| `newTerrainGrid` | Function | Constructs a `TerrainGrid` for a flat terrain based on provided and clamped `NewTerrainOptions`. |
| `createTerrainEntity` | Function | Instantiates a `SceneEntity` and attaches a `TerrainBehaviour` using either a pre-existing `TerrainGrid` or derived settings. |
| `rebuildTerrain` | Function | Replaces the blocks of an existing `TerrainBehaviour` with those from a new `TerrainGrid`, preserving other terrain properties like caves and history. |
| `loadHeightmapFile` | Function | Asynchronously reads a local file, determining if it is a 16-bit raw file or an image, and converts it into a `LoadedHeightmap`. |
| `pickHeightmapFile` | Function | Prompts the user via a file input dialog to select a heightmap file, returning the selected `File` object or `null`. |
| `heightmapSources` | Constant | A `WeakMap` used to store the associated `LoadedHeightmap` and `HeightmapTerrainOptions` for each `TerrainBehaviour` instance during the current session. |

## 3. Implementation Details & Side Effects
- **Core Logic:**
    - **Heightmap Planning:** `planHeightmapTerrain` calculates chunk dimensions by first testing a resolution of 128, then 256, and finally scaling down based on `MAX_HEIGHTMAP_CHUNKS` if necessary, ensuring aspect ratio is maintained.
    - **Grid Generation:** `heightmapGrid` uses the plan to initialize a `TerrainGrid`, imports the heightmap data (potentially smoothed), and then expands the `heightRange` by a padding factor to allow for terrain modification via brushes.
    - **File Loading:** `loadHeightmapFile` uses file extension checks to dispatch to either `rawToHeightmap` (for 16-bit files) or uses `createImageBitmap` and `rgbaToHeightmap` (for image files).
    - **Flat Terrain Creation:** `newTerrainGrid` uses `clampNewTerrain` to enforce constraints on chunk size and count before initializing the grid with specific size and resolution settings.
- **Side Effects:**
    - `loadHeightmapFile`: Reads data from the filesystem via the `File` object's `arrayBuffer()` or uses browser APIs (`createImageBitmap`).
    - `pickHeightmapFile`: Interacts with the browser's file input mechanism (`input.click()`).
    - `createTerrainEntity`: Interacts with the rendering context (`gl: WebGL2RenderingContext`) to instantiate and configure a `SceneEntity`.
- **Error Handling:**
    - `loadHeightmapFile` throws an `Error` if a raw file is loaded but lacks sufficient height data (`map.width < 2`).
    - `pickHeightmapFile` resolves to `null` if the user cancels the file selection dialog.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `File`, `Uint8Array`, `document`, `ImageBitmap`, `WebGL2RenderingContext` (Browser APIs).
- **Internal:** [omega-game-engine](/omega-game-engine.md)