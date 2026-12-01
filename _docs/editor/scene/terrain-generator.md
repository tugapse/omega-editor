## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TerrainGenerator | /editor/scene/terrain-generator.ts |

This component is responsible for defining, managing, and generating the procedural data structures required for terrain relief generation. It encapsulates all parameters—such as scale, amplitude, and octaves—that control the shape and features of a height map, providing presets and configuration groups for user interaction. It also contains the core logic to render a visual preview of this generated relief, incorporating biome coloring and shading.

Architecturally, this file serves as a critical data model and service layer for terrain editing. It defines the interfaces (`ReliefSettings`, `ReliefField`, etc.) that drive the UI configuration, while functions like `reliefPreview` and `biomeBar` act as rendering services, consuming these settings to produce visual outputs used by the main engine components like `omega-game-engine`.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ReliefSettings` | Interface | Defines all numerical parameters that control the terrain relief generation process. |
| `ReliefKey` | Type | A union type representing all keys available in `ReliefSettings`. |
| `RELIEF_DEFAULT` | Constant | The default set of `ReliefSettings` used when no specific values are provided. |
| `ReliefPreset` | Interface | Defines a named set of terrain settings, excluding the seed. |
| `RELIEF_PRESETS` | Constant | An array containing predefined, reusable configurations for terrain styles (e.g., 'mountains', 'plains'). |
| `ReliefShapeKey` | Type | A union type representing all keys in `ReliefSettings` except for 'seed'. |
| `ReliefField` | Interface | Defines a single configurable field for the UI, including min/max bounds and display options. |
| `ReliefGroup` | Interface | A collection of `ReliefField`s grouped under a descriptive label. |
| `RELIEF_GROUPS` | Constant | An array structuring all available terrain configuration fields into logical groups for the editor UI. |
| `reliefFrom` | Function | Constructs a complete `ReliefSettings` object from optional saved field data, falling back to `RELIEF_DEFAULT` for missing values. |
| `withPreset` | Function | Creates a new `ReliefSettings` object by merging the provided settings with a specific preset's values, preserving the original seed. |
| `matchingReliefPreset` | Function | Compares a given `ReliefSettings` object against all defined presets to find a matching preset ID, ignoring the seed value. |
| `formatReliefValue` | Function | Converts a raw numerical value into a user-friendly string format based on the field's configuration (e.g., percentage or unit suffix). |
| `ReliefPreview` | Interface | The output structure containing the generated RGBA pixel data, size, and height range for a relief visualization. |
| `reliefPreview` | Function | Generates a visual preview of the terrain relief based on settings, area, and optional biome data, returning a `ReliefPreview`. |
| `biomeBar` | Function | Generates a 1D color bar representing the distribution of biomes across the height range, given `BiomeOptions`. |
| `BIOME_COLORS` | Constant | An array of default RGB color triplets used when a biome does not specify its own color. |
| `BiomeField` | Interface | Defines a configurable field specifically for biome parameter tuning. |
| `BIOME_FIELDS` | Constant | An array structuring all available biome configuration fields for the editor UI. |
| `startingBiomes` | Function | Returns the default configuration of biomes for a new terrain instance. |
| `addBiome` | Function | Adds a new biome to an existing `BiomeOptions` structure, adjusting boundaries as necessary. |
| `removeBiome` | Function | Removes a biome at a specified index from `BiomeOptions`, re-normalizing the upper bounds. |
| `setBiome` | Function | Updates the properties of a biome at a given index within `BiomeOptions`, ensuring boundary constraints are maintained. |
| `biomeHasLayer` | Function | Checks if a specific biome configuration allows for a terrain layer to be placed. |
| `toggleBiomeLayer` | Function | Adds or removes a specified layer index from a biome's layer list within `BiomeOptions`. |
| `sameBiomes` | Function | Performs a deep comparison between two `BiomeOptions` objects to determine if they are identical. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `reliefPreview` function implements noise sampling and shading. It calculates the height difference (slope) between adjacent points to determine shading intensity (light from north-west). If biomes are present, it uses a tinting function derived from biome weights (`w`) to color each pixel based on the biome distribution at that point, rather than using a fixed height-based color gradient. The `biomeBar` function maps normalized height values to biome color weights.
- **Side Effects:** None. The functions operate purely on input data structures to produce new, immutable output structures (e.g., `ReliefPreview`, new `BiomeOptions`).
- **Error Handling:** The `reliefPreview` function handles potential division by zero or invalid ranges by using `Math.max(..., 1e-3)` when calculating the height range (`range`) and cell size. The `withPreset` function gracefully falls back to returning the original settings if the requested preset ID is not found.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:**
    - `omega-game-engine` (Used for `BiomeOptions`, `BiomeOverride`, `reliefField`, `sampleField`, etc.)