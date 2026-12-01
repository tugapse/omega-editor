## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **quality-model.ts** | [src/editor/quality/quality-model.ts](/src/editor/quality/quality-model.ts) |

This component defines the data structures and logic necessary for managing rendering quality settings within the engine, separating preview overrides from the actual scene's persistent quality state. It handles the translation between high-level quality presets (like 'High' or 'Low') and the granular numerical/boolean parameters that control rendering pipelines and terrain behaviors.

It functions as a core data model and utility service layer, providing mechanisms to read, write, and compare quality settings between a live [Scene](/omega-game-engine.md) instance and defined quality presets. This allows for features like applying preset overrides, matching a scene to a preset, and snapshotting quality states for restoration.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `QUALITIES` | Array | A list mapping `RenderQuality` enums to human-readable labels. |
| `MULTIPLIER_KEYS` | Array | A constant array defining keys that represent multiplicative factors for scene values. |
| `MultiplierKey` | Type | A type alias for keys within `MULTIPLIER_KEYS`. |
| `SceneQuality` | Interface | Defines the complete set of parameters that constitute a scene's quality settings. |
| `SceneQualityKey` | Type | A type alias for keys within `SceneQuality`. |
| `SceneValue` | Type | A type alias representing possible values for scene quality parameters (number, boolean, 'mixed', undefined). |
| `previewPreset` | Function | Generates a `QualityOverrides` object representing the ratio of a specific `RenderQuality` preset relative to the 'High' preset. |
| `clean` | Function | Filters an input `QualityOverrides` object, removing any properties whose values are `undefined` or `null`. |
| `matchingPreview` | Function | Determines which `RenderQuality` preset best matches a given set of `QualityOverrides`. |
| `presetSceneValue` | Function | Extracts a specific quality value from a `RenderQuality` preset, returning `undefined` if the preset intentionally leaves that value unset. |
| `matchingScene` | Function | Determines which `RenderQuality` preset best matches the current quality settings of a given `SceneQuality`. |
| `terrainParts` | Function | Iterates over a [Scene](/omega-game-engine.md) to segregate its attached behaviors into terrain, grass, and tree categories. |
| `common` | Function | Aggregates a list of values (number or boolean) into a single representative value, returning 'mixed' if values differ. |
| `readSceneQuality` | Function | Reads the current pipeline settings and terrain behaviors from a [Scene](/omega-game-engine.md) and compiles them into a `SceneQuality` object. |
| `writeSceneQuality` | Function | Mutates a [Scene](/omega-game-engine.md) by setting a specific quality parameter, either on the pipeline or on all associated terrain/grass/tree components. |
| `applyScenePreset` | Function | Applies the settings of a specified `RenderQuality` preset directly to a [Scene](/omega-game-engine.md). |
| `copyPreviewToScene` | Function | Applies the multiplicative and overriding values from a `QualityOverrides` object onto the current state of a [Scene](/omega-game-engine.md). |
| `SceneQualitySnapshot` | Interface | Defines the structure for saving the current state of a scene's quality settings for later restoration. |
| `snapshotSceneQuality` | Function | Captures the current pipeline and terrain/grass/tree states of a [Scene](/omega-game-engine.md) into a `SceneQualitySnapshot`. |
| `extendSnapshot` | Function | Updates an existing `SceneQualitySnapshot` by incorporating the current state of a [Scene](/omega-game-engine.md) for any components not already recorded. |
| `restoreSceneQuality` | Function | Reapplies the settings stored in a `SceneQualitySnapshot` back onto a [Scene](/omega-game-engine.md). |
| `migrateViewportQuality` | Function | Converts an older, simpler viewport quality object into the modern `QualityOverrides` structure, handling defaults. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component relies heavily on ratio calculations (`previewPreset`) to normalize preset values against the 'High' preset. It uses comparison functions (`same`) to determine equivalence between scene values and preset expectations. State manipulation involves iterating over scene objects to extract or apply behaviors (`terrainParts`, `writeSceneQuality`). Snapshotting involves deep copying relevant state data from the scene components.
- **Side Effects:** The functions `writeSceneQuality`, `applyScenePreset`, `copyPreviewToScene`, and `restoreSceneQuality` directly mutate the state of the input [Scene](/omega-game-engine.md) object and its associated terrain/grass/tree components.
- **Error Handling:** The `matchingPreview` and `matchingScene` functions return `null` if no matching preset is found, serving as a controlled failure state rather than throwing an error.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** [omega-game-engine](/omega-game-engine.md)