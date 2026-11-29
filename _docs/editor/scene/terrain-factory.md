## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TerrainFactory | /editor/scene/terrain-factory.ts |

This component is responsible for the creation, planning, and instantiation of terrain geometry, whether derived from a heightmap file or generated as a flat, procedural surface. It provides the necessary interfaces and functions to convert raw data (like image files) into structured, renderable terrain entities within the game engine.

It acts as a high-level service layer within the scene management architecture. It consumes raw data and configuration options to produce concrete instances of [TerrainGrid](/editor/scene/terrain-factory.md) and ultimately wraps these in a [SceneEntity](/omega-game-engine/SceneEntity.md) managed by a [TerrainBehaviour](/omega-game-engine/TerrainBehaviour.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `LoadedHeightmap` | Interface | Defines the structure for a heightmap loaded from a file, including the map data, bit depth, and original filename. |
| `HeightmapTerrainOptions` | Interface | Contains parameters required to transform a raw heightmap into a terrain, such as dimensions, height range, and smoothing preference. |
| `HeightmapTerrainPlan` | Interface | Describes the calculated structure of a terrain derived from a heightmap, including its settings and chunk dimensions. |
| `MAX_HEIGHTMAP_CHUNKS` | Constant | The maximum allowed product of chunksX and chunksZ for heightmap terrains (64). |
| `defaultHeightmapOptions` | Function | Generates default `HeightmapTerrainOptions` based on a provided `LoadedHeightmap`. |
| `planHeightmapTerrain` | Function | Calculates the optimal chunk dimensions (`chunksX`, `chunksZ`) and terrain settings based on a heightmap and its options, respecting `MAX_HEIGHTMAP_CHUNKS`. |
| `heightmapGrid` | Function | Creates a `TerrainGrid` by applying a heightmap to it, using the planning functions and adjusting the final height range for brush interaction. |
| `NewTerrainOptions` | Interface | Defines parameters for creating a procedurally flat terrain, including chunk size, resolution, and chunk counts. |
| `NEW_TERRAIN_DEFAULT` | Constant | Provides default options for creating a new, flat terrain. |
| `NEW_TERRAIN_CHUNK_SIZES` | Constant | An array listing supported chunk sizes for new terrains. |
| `NEW_TERRAIN_RESOLUTIONS` | Constant | An array listing supported resolutions for new terrains. |
| `MAX_NEW_TERRAIN_SIDE` | Constant | The maximum allowed number of blocks along one side for a new terrain (16). |
| `MAX_NEW_TERRAIN_CHUNKS` | Constant | The maximum allowed product of chunksX and chunksZ for new terrains (128). |
| `clampNewTerrain` | Function | Validates and clamps input `NewTerrainOptions` against predefined limits and supported sizes. |
| `newTerrainGrid` | Function | Constructs a `TerrainGrid` representing a flat, procedurally generated terrain based on clamped options. |
| `createTerrainEntity` | Function | Instantiates a complete `SceneEntity` by attaching a `TerrainBehaviour` configured with either a heightmap grid or flat settings. |
| `rebuildTerrain` | Function | Replaces the existing blocks of a `TerrainBehaviour` with the blocks from a new `TerrainGrid`, preserving other terrain properties like caves and history. |
| `loadHeightmapFile` | Function | Asynchronously reads a file, determining if it is a 16-bit raw file or an 8-bit image, and converts it into a `LoadedHeightmap`. |
| `pickHeightmapFile` | Function | Prompts the user via a file input dialog to select a heightmap file, returning the selected `File` object or `null`. |
| `heightmapSources` | WeakMap | A session-scoped map tracking the heightmap source and options associated with a specific `TerrainBehaviour` instance. |

## 3. Implementation Details & Side Effects
- **Core Logic:** Terrain generation involves two primary paths: heightmap-based (using `planHeightmapTerrain` to determine chunk distribution based on aspect ratio and a maximum chunk limit, then using `importHeightmap` to populate the grid) or procedural (using `clampNewTerrain` to enforce limits on chunk size and count, then initializing a flat `TerrainGrid`). The `loadHeightmapFile` function handles file type detection (raw vs. image) and delegates conversion to specialized functions like `rawToHeightmap` or `rgbaToHeightmap`.
- **Side Effects:** The code interacts with the external environment via file system access (implicitly through `File` objects passed to `loadHeightmapFile`) and the browser DOM/APIs (via `pickHeightmapFile` and `createImageBitmap`). It mutates the state of `TerrainBehaviour` instances when calling `rebuildTerrain`.
- **Error Handling:** `loadHeightmapFile` explicitly throws an `Error` if a raw file is loaded but lacks sufficient height data (`map.width < 2`).

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `File`, `Uint8Array`, `ImageBitmap`, `CanvasRenderingContext2D` (DOM APIs).
- **Internal:** [omega-game-engine/TerrainSettings.md](/omega-game-engine/TerrainSettings.md), [omega-game-engine/Heightmap.md](/omega-game-engine/Heightmap.md), [omega-game-engine/SceneEntity.md](/omega-game-engine/SceneEntity.md), [omega-game-engine/TerrainBehaviour.md](/omega-game-engine/TerrainBehaviour.md), [omega-game-engine/TerrainGrid.md](/omega-game-engine/TerrainGrid.md), [omega-game-engine/DEFAULT_TERRAIN_SETTINGS.md](/omega-game-engine/DEFAULT_TERRAIN_SETTINGS.md).