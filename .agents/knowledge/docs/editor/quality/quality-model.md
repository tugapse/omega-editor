## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **QualityModel** | [editor/quality/quality-model.ts](/editor/quality/quality-model.ts) |

This component defines the data structures and logic necessary for managing and manipulating quality settings within the application, specifically relating to rendering pipelines and terrain behaviors. Its primary responsibility is to bridge the gap between predefined quality presets (like 'Low' or 'Ultra') and the actual, granular settings applied to a live `Scene` object. It handles the translation between abstract quality levels and concrete numerical or boolean values for various rendering aspects.

This module functions as a core service layer responsible for quality management. It provides utilities to read the current quality state of a [Scene](/omega-game-engine.md) into a `SceneQuality` object, apply predefined quality presets via [QualityOverrides](/omega-game-engine.md), and snapshot/restore the scene's quality state. It interacts heavily with the engine's core types like `Scene`, `TerrainBehaviour`, and `QualityOverrides`.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `QUALITIES` | Array | A constant array mapping `RenderQuality` enums to human-readable labels. |
| `MULTIPLIER_KEYS` | Array | A constant array listing keys in `QualityOverrides` that represent multiplicative factors. |
| `SceneQuality` | Interface | Defines the complete set of configurable quality parameters for a scene, including pipeline and terrain settings. |
| `SceneQualityKey` | Type | A union type representing the keys available in the `SceneQuality` interface. |
| `SceneValue` | Type | A union type representing the possible values for a `SceneQuality` key (number, boolean, 'mixed', or undefined). |
| `previewPreset` | Function | Generates a `QualityOverrides` object representing the differences between a specific `RenderQuality` preset and the 'High' preset. |
| `clean` | Function | Filters an input `QualityOverrides` object, removing any properties whose values are `undefined` or `null`. |
| `matchingPreview` | Function | Takes a `QualityOverrides` object and determines which `RenderQuality` preset it most closely matches. |
| `presetSceneValue` | Function | Retrieves the specific value for a given `SceneQualityKey` from a specified `RenderQuality` preset. |
| `matchingScene` | Function | Takes a `SceneQuality` object and determines which `RenderQuality` preset it most closely matches. |
| `terrainParts` | Function | Iterates over a `Scene` to extract all associated `TerrainBehaviour`, `TerrainGrassBehaviour`, and `TerrainVegetationBehaviour` instances. |
| `common` | Function | Aggregates a list of values (number or boolean) into a single representative value, returning 'mixed' if values differ. |
| `readSceneQuality` | Function | Reads the current settings from a `Scene` object and compiles them into a `SceneQuality` structure. |
| `writeSceneQuality` | Function | Applies a specific quality setting (`key` and `value`) to the corresponding pipeline settings or terrain behaviors within a `Scene`. |
| `applyScenePreset` | Function | Applies the full quality settings of a specified `RenderQuality` preset directly to a `Scene`. |
| `copyPreviewToScene` | Function | Applies the overrides from a `QualityOverrides` object onto a `Scene`, using multiplication for numeric values and direct replacement for others. |
| `SceneQualitySnapshot` | Interface | Defines the structure used to save the current state of a scene's quality settings for later restoration. |
| `snapshotSceneQuality` | Function | Captures the current state of a `Scene` into a `SceneQualitySnapshot`. |
| `extendSnapshot` | Function | Merges the current state of a `Scene` into an existing `SceneQualitySnapshot`, only adding new or unique components. |
| `restoreSceneQuality` | Function | Reapplies the settings stored in a `SceneQualitySnapshot` back onto a `Scene`. |
| `migrateViewportQuality` | Function | Converts an older, simpler viewport quality structure into the modern `QualityOverrides` format. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The module heavily relies on comparison functions (`same`) and aggregation logic (`common`) to reconcile differences between presets and actual scene states. `previewPreset` calculates ratios relative to the 'High' preset, while `copyPreviewToScene` applies these ratios as multipliers to the existing scene values. Snapshotting involves iterating over scene objects to collect specific behavior instances and their current parameters.
- **Side Effects:** The functions `writeSceneQuality`, `applyScenePreset`, and `copyPreviewToScene` directly mutate the state of the input `Scene` object by modifying its `renderPipeline.settings` or the properties of its constituent terrain behaviors.
- **Error Handling:** The `matchingPreview` and `matchingScene` functions return `null` if no exact match is found for the provided overrides or scene state, acting as a controlled fallback rather than throwing an error.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None explicitly listed beyond assumed engine imports.
- **Internal:** [omega-game-engine](/omega-game-engine.md)
