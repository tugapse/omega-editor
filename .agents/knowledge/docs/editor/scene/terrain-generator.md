## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TerrainGenerator | /editor/scene/terrain-generator.ts |

This component is responsible for defining the parameters and logic required to procedurally generate terrain relief. It encapsulates all the numerical controls—such as scale, amplitude, octaves, and sharpness—that define the shape, height, and features of a landscape. It also provides structures for defining presets and mapping these settings to user-facing controls.

Architecturally, this file serves as a configuration and utility layer for terrain generation. It provides the core data structures (`ReliefSettings`, `ReliefPreset`, `ReliefGroup`) that feed into the engine's height calculation functions, such as those found in `omega-game-engine`. It acts as the interface between the editor's UI controls and the underlying mathematical terrain generation processes.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ReliefSettings` | Interface | Defines all numerical parameters used by the terrain generator (seed, scale, amplitude, etc.). |
| `ReliefKey` | Type | A union of keys available in `ReliefSettings`. |
| `RELIEF_DEFAULT` | Constant | The default set of `ReliefSettings` used when no specific values are provided. |
| `ReliefPreset` | Interface | Defines a named preset for terrain settings, containing an ID, label, and settings (excluding seed). |
| `RELIEF_PRESETS` | Constant | An array containing predefined, named configurations for terrain generation. |
| `ReliefShapeKey` | Type | A union of keys from `ReliefSettings` excluding 'seed'. |
| `ReliefField` | Interface | Defines a single adjustable field for the terrain inspector, including min/max/step values. |
| `ReliefGroup` | Interface | Groups related `ReliefField`s together for organizational purposes in the UI. |
| `RELIEF_GROUPS` | Constant | An array defining the structure and content of the terrain generator's control groups. |
| `reliefFrom` | Function | Converts optional saved field options into a complete `ReliefSettings` object, applying defaults for missing values. |
| `withPreset` | Function | Creates a new `ReliefSettings` object by merging a base setting with the values from a specified preset ID, preserving the original seed. |
| `matchingReliefPreset` | Function | Determines which preset, if any, closely matches a given set of `ReliefSettings` (ignoring the seed). |
| `formatReliefValue` | Function | Formats a raw numerical value according to the display requirements of a specific `ReliefField` (e.g., percentage or unit suffix). |
| `ReliefPreview` | Interface | Structure holding the resulting texture data (RGBA array, size, min/max height) from a terrain preview calculation. |
| `reliefPreview` | Function | Generates a visual preview of the terrain relief, either tinted by height or by associated biomes, based on provided settings and area. |
| `biomeBar` | Function | Generates a 1D color bar representing the distribution of biomes across a normalized range. |
| `BIOME_COLORS` | Constant | A predefined array of default RGB color values (0 to 1) used for biomes lacking specific color definitions. |
| `BiomeField` | Interface | Defines a single adjustable field specifically for biome parameters. |
| `BIOME_FIELDS` | Constant | An array defining the structure and content of the biome generator's control fields. |
| `startingBiomes` | Function | Returns the default configuration for biome options. |
| `addBiome` | Function | Adds a new biome to an existing `BiomeOptions` structure, adjusting boundaries as necessary. |
| `removeBiome` | Function | Removes a biome at a specified index from `BiomeOptions`, adjusting boundaries. |
| `setBiome` | Function | Modifies the properties of a specific biome within `BiomeOptions`, recalculating boundary constraints. |
| `biomeHasLayer` | Function | Checks if a specific biome is configured to generate a layer at a given layer index. |
| `toggleBiomeLayer` | Function | Adds or removes a specified layer index from a biome's layer list within `BiomeOptions`. |
| `sameBiomes` | Function | Compares two `BiomeOptions` structures to determine if they are identical. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component primarily defines data structures and utility functions for configuration management. The `reliefPreview` function implements the core height sampling and shading logic, calculating height differences (`dx`, `dz`) to determine shading intensity. Biome functions (`addBiome`, `setBiome`, etc.) manage the sequential boundary conditions of biome layers.
- **Side Effects:** None. The functions operate purely on input data structures (`ReliefSettings`, `BiomeOptions`) and return new, modified structures or calculated arrays (`Uint8ClampedArray`, `ReliefPreview`).
- **Error Handling:** `reliefFrom` handles missing or non-finite input values by falling back to `RELIEF_DEFAULT`. `withPreset` gracefully returns the original settings if the requested preset ID is not found.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine` (Used for `BiomeOptions`, `ReliefArea`, `reliefField`, `sampleField`, etc.)
- **Internal:** None explicitly imported from other documented internal modules.
