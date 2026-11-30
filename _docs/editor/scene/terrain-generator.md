## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **TerrainGenerator** | [src/editor/scene/terrain-generator.ts](/src/editor/scene/terrain-generator.ts) |

This component is responsible for defining, configuring, and generating procedural terrain relief data. It encapsulates the mathematical parameters (like scale, amplitude, octaves) necessary to generate height maps, providing a structured way for users to define the topography of a scene. It also provides presets and UI structures (`ReliefGroup`, `ReliefField`) to manage these complex settings interactively.

Architecturally, this file serves as a core data model and service layer for terrain generation within the engine. It interfaces with the engine's core geometry and biome systems, specifically relying on functions from [omega-game-engine](/omega-game-engine.md) to perform the actual field sampling and biome tinting, ultimately producing a `ReliefPreview` object.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ReliefSettings` | Interface | Defines all numerical parameters used to configure a terrain relief generation process. |
| `ReliefKey` | Type | A union type representing all keys available in `ReliefSettings`. |
| `RELIEF_DEFAULT` | Constant | The default set of `ReliefSettings` used when no specific configuration is provided. |
| `ReliefPreset` | Interface | Defines a named configuration preset, containing settings derived from `ReliefSettings` but excluding the seed. |
| `RELIEF_PRESETS` | Constant | An array containing predefined, reusable sets of `ReliefPreset` configurations. |
| `ReliefShapeKey` | Type | A type derived from `ReliefKey`, excluding the 'seed' property, used for field identification. |
| `ReliefField` | Interface | Defines the metadata for a single adjustable parameter in the UI, including min/max/step values. |
| `ReliefGroup` | Interface | Groups related `ReliefField` definitions together for organized UI presentation. |
| `RELIEF_GROUPS` | Constant | An array defining the structure and content of the terrain generator's configuration fields, grouped logically. |
| `ReliefFieldOptions` | Type | An input type used by `reliefFrom` to represent saved field data. |
| `reliefFrom` | Function | Constructs a full `ReliefSettings` object by merging `RELIEF_DEFAULT` with provided saved field data, safely handling missing or invalid values. |
| `withPreset` | Function | Creates a new `ReliefSettings` object by applying the settings from a specified `ReliefPreset` while preserving the original seed. |
| `matchingReliefPreset` | Function | Compares a given `ReliefSettings` object against all defined presets to find the ID of the closest matching preset (excluding the seed). |
| `formatReliefValue` | Function | Converts a raw numerical value into a human-readable string format based on the `ReliefField`'s configuration (handling percentages or units). |
| `ReliefPreview` | Interface | The output structure containing the raw pixel data (`rgba`), dimensions (`size`), and height range (`min`, `max`) of the generated relief. |
| `reliefPreview` | Function | Generates a visual preview of the terrain relief. It samples the height field based on `ReliefSettings` over a specified `ReliefArea`, optionally tinting points based on provided `BiomeOptions`. |
| `mix` | Function | A utility function used internally by `reliefPreview` to linearly interpolate between two color arrays based on a given factor. |
| `BIOME_COLORS` | Constant | A static array defining default RGB color values (normalized 0-1) for biomes that lack specific color definitions. |
| `BiomeField` | Interface | Defines the metadata structure for a biome-specific adjustable parameter. |
| `BIOME_FIELDS` | Constant | An array defining the structure and content of the biome generator's configurable fields. |
| `startingBiomes` | Function | Returns the initial `BiomeOptions` structure containing the default set of biomes. |
| `addBiome` | Function | Creates a new biome entry in the `BiomeOptions`, ensuring proper spacing between existing biomes. |
| `removeBiome` | Function | Removes a biome at a specified index from the `BiomeOptions`, adjusting the `upTo` values of remaining biomes. |
| `setBiome` | Function | Modifies the properties of a specific biome within `BiomeOptions`, recalculating the `upTo` boundaries for all biomes to maintain order. |
| `biomeHasLayer` | Function | Checks if a specific biome is configured to place a layer at a given layer index. |
| `toggleBiomeLayer` | Function | Adds or removes a specific layer index from a biome's layer list, ensuring the list remains sorted and correctly represents the state (or lack thereof). |
| `sameBiomes` | Function | Performs a deep comparison of two `BiomeOptions` objects to determine if their configurations are identical. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `reliefPreview` function implements a noise sampling and shading algorithm. It first generates a height field using `reliefField` and samples it into a 2D array. It then iterates over every pixel, calculates a shading factor based on the local gradient (approximated using neighboring heights), and applies a color tint based on the height value (`t`) or provided biome data. The biome tinting logic uses a custom function that samples the biome density map (`w`) at the pixel coordinates.
- **Side Effects:** None. The component is purely computational, generating data structures (`ReliefPreview`) based on input parameters.
- **Error Handling:** The `reliefFrom` function includes defensive checks (`typeof v === 'number' && Number.isFinite(v)`) to prevent invalid data from corrupting the default settings. The `reliefPreview` function handles potential division by zero or out-of-bounds access by using `Math.min(Math.max(j, 0), size - 1)` when accessing height arrays.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** [omega-game-engine](/omega-game-engine.md)