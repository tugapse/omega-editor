## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **quality-model.ts** | [src/editor/quality/quality-model.ts](/src/editor/quality/quality-model.ts) |

This component defines the data structures and logic necessary for managing rendering quality settings within the engine, separating preview overrides from the actual state of a scene. It provides mechanisms to translate between preset quality levels (like 'High' or 'Low'), user-defined scene settings, and transient preview overrides.

It functions as a core data model and utility service within the engine's quality management subsystem. It interacts heavily with the core engine definitions found in [omega-game-engine](/omega-game-engine.md) to read, write, and compare quality states across scenes and previews.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `QUALITIES` | Array | A static list mapping `RenderQuality` enums to human-readable labels. |
| `MULTIPLIER_KEYS` | Array | A constant array listing keys that represent multiplicative factors for quality adjustments. |
| `MultiplierKey` | Type | A type alias for keys within `MULTIPLIER_KEYS`. |
| `SceneQuality` | Interface | Defines the complete set of render pipeline and terrain quality settings for a scene. |
| `SceneQualityKey` | Type | A type alias for the keys present in `SceneQuality`. |
| `SceneValue` | Type | A type alias representing possible values for scene quality attributes (number, boolean, 'mixed', or undefined). |
| `previewPreset` | Function | Generates a `QualityOverrides` object representing the difference between a given `RenderQuality` preset and the 'High' preset. |
| `clean` | Function | Filters an `QualityOverrides` object, removing any properties whose values are `undefined` or `null`. |
| `matchingPreview` | Function | Determines which `RenderQuality` preset an arbitrary `QualityOverrides` object corresponds to by comparing all its keys and values against defined presets. |
| `presetSceneValue` | Function | Extracts a specific quality value from a `RenderQuality` preset, returning `undefined` if the preset intentionally leaves that value unset. |
| `matchingScene` | Function | Determines which `RenderQuality` preset best matches the current settings of a given `SceneQuality` object, respecting unset values. |
| `terrainParts` | Function | Iterates through a `Scene` to separate and collect all instances of `TerrainBehaviour`, `TerrainGrassBehaviour`, and `TerrainVegetationBehaviour`. |
| `common` | Function | Aggregates a list of values (`number` or `boolean`) into a single representative value, returning `'mixed'` if values differ, or `undefined` if the list is empty. |
| `readSceneQuality` | Function | Reads the current state of a `Scene` and compiles it into a complete `SceneQuality` object, aggregating terrain/grass/tree behaviors. |
| `writeSceneQuality` | Function | Mutates a `Scene` by applying a specific quality setting (`number` or `boolean`) to either the pipeline settings or all associated terrain/grass/tree components. |
| `applyScenePreset` | Function | Applies a specific `RenderQuality` preset directly to a `Scene` object. |
| `copyPreviewToScene` | Function | Applies the multiplicative and replacement logic of a `QualityOverrides` object onto a `Scene`, modifying its underlying settings. |
| `SceneQualitySnapshot` | Interface | Defines the structure for capturing the current state of a scene's quality settings, including pipeline, terrains, grass, and trees. |
| `snapshotSceneQuality` | Function | Creates a `SceneQualitySnapshot` by capturing the current state of a given `Scene`. |
| `extendSnapshot` | Function | Updates an existing `SceneQualitySnapshot` by adding any new or differing terrain/grass/tree components found in the current `Scene`. |
| `restoreSceneQuality` | Function | Reverts a `Scene` to a previously saved state using a `SceneQualitySnapshot`. |
| `migrateViewportQuality` | Function | Converts an older, simplified quality configuration object (`viewportQuality`) into the modern `QualityOverrides` format. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component relies on ratio calculations (using `round` and `ratio` helper functions) to derive preview overrides from base presets. It uses aggregation logic (`common`) to reconcile multiple instances of terrain/grass/tree behaviors into a single scene quality value. State modification functions (`writeSceneQuality`, `copyPreviewToScene`) apply changes either to the main pipeline settings or iterate over collections of terrain/grass/tree objects to apply changes uniformly.
- **Side Effects:** The functions `writeSceneQuality`, `copyPreviewToScene`, `applyScenePreset`, and `restoreSceneQuality` all mutate the state of the input `Scene` object by directly modifying properties on its pipeline settings or its associated terrain/grass/tree behaviours.
- **Error Handling:** The `matchingPreview` and `matchingScene` functions handle ambiguity by returning `null` if no perfect match is found for the provided overrides or scene quality. The `copyPreviewToScene` function uses clamping logic (`clamp`) to ensure numerical values remain within sensible bounds (e.g., density between 0 and 1).

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** [omega-game-engine](/omega-game-engine.md)