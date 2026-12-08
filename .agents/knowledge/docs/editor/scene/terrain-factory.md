## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TerrainFactory | /editor/scene/terrain-factory.ts |

This component provides a comprehensive set of utilities for generating terrain geometry, supporting both procedural (flat) and heightmap-derived terrains. Its primary responsibility is to translate raw height data—whether from a loaded file or defined parameters—into structured `TerrainGrid` objects and subsequently into usable `SceneEntity` components within the game engine.

This factory acts as a specialized construction service within the application's scene management layer. It interfaces with engine primitives like `TerrainGrid` and `SceneEntity` to build terrain assets. It relies on configuration data from `omega-game-engine` modules, such as `TerrainSettings`, to define the physical properties of the resulting terrain, ensuring consistency across different terrain generation methods.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `LoadedHeightmap` | Interface | Defines the structure for a heightmap loaded from a file, including the map data, bit depth, and original file name. |
| `HeightmapTerrainOptions` | Interface | Specifies parameters required to convert a heightmap into a terrain, including dimensions and height scaling. |
| `HeightmapTerrainPlan` | Interface | Contains the resulting configuration plan for a heightmap terrain, detailing settings and chunk counts. |
| `defaultHeightmapOptions` | Function | Calculates default terrain options based on a loaded heightmap, adjusting for bit depth. |
| `planHeightmapTerrain` | Function | Determines the optimal chunk resolution (`chunksX`, `chunksZ`) for a heightmap based on a maximum chunk limit. |
| `heightmapGrid` | Function | Creates a `TerrainGrid` instance by applying a heightmap to a grid structure and adjusting the height range for editing. |
| `NewTerrainOptions` | Interface | Defines parameters for creating a procedurally flat terrain, including chunk size, resolution, and chunk counts. |
| `NEW_TERRAIN_DEFAULT` | Constant | Default configuration object for creating a new, flat terrain. |
| `NEW_TERRAIN_CHUNK_SIZES` | Constant | Array of supported chunk sizes for new terrain generation. |
| `NEW_TERRAIN_RESOLUTIONS` | Constant | Array of supported resolutions for new terrain generation. |
| `clampNewTerrain` | Function | Validates and clamps input `NewTerrainOptions` against predefined maximum limits and allowed discrete values. |
| `newTerrainGrid` | Function | Constructs a `TerrainGrid` from a set of clamped procedural terrain options. |
| `createTerrainEntity` | Function | Instantiates a `SceneEntity` and attaches a `TerrainBehaviour` to it, using either a provided `TerrainGrid` or derived settings. |
| `rebuildTerrain` | Function | Replaces the existing block structure of a `TerrainBehaviour` with a new `TerrainGrid`, preserving higher-level terrain properties. |
| `loadHeightmapFile` | Function | Asynchronously reads a local file (supporting `.r16`, `.raw`, or image formats) and converts it into a `LoadedHeightmap`. |
| `pickHeightmapFile` | Function | Prompts the user via a file input dialog to select a heightmap file. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component features two primary construction paths: heightmap-based generation (`planHeightmapTerrain`, `heightmapGrid`) which calculates optimal chunking based on aspect ratio and a maximum chunk count, and procedural generation (`newTerrainGrid`) which clamps user inputs to predefined discrete values. The `loadHeightmapFile` function handles file type detection and delegates parsing to specialized internal functions (`rawToHeightmap`, `rgbaToHeightmap`).
- **Side Effects:** The code explicitly interacts with the filesystem/user interface via `pickHeightmapFile` (which triggers a browser file picker) and uses `File` objects provided by the caller in `loadHeightmapFile`. It also interacts with the rendering context (`WebGL2RenderingContext`) when creating a `SceneEntity`.
- **Error Handling:** `loadHeightmapFile` throws an `Error` if the loaded heightmap width is less than 2. `pickHeightmapFile` resolves to `null` if the user cancels the file selection.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- None

**Module Dependencies:**
- **Standard/External:** `File`, `Uint8Array`, `WebGL2RenderingContext` (Browser APIs)
- **Internal:** [omega-game-engine](/omega-game-engine.md)
