# SceneQualityEditor (`src/editor/quality/scene-quality-editor.ts`)

This file manages the reading, writing, and matching of quality settings between a scene's runtime state and predefined quality presets, affecting pipeline and terrain components.

## Look here to
- How do I determine which `RenderQuality` preset matches the current state of a `SceneQuality` object?
- Where can I find the logic to apply a specific `RenderQuality` preset to a `Scene`?
- How do I extract all `TerrainBehaviour`, `TerrainGrassBehaviour`, and `TerrainVegetationBehaviour` instances from a `Scene`?
- What is the flow for updating a single quality setting (like `lodBias`) across the scene's components?
- How are preview overrides applied, specifically when scaling existing values?

## Not here
- The definition of `RenderQuality` presets: defined in `omega-game-engine`.
- The structure of `SceneQuality` or `QualityValue`: defined in `./quality-model` and `./quality-value`.
- The core scene application logic: handled by `Scene.applyQuality(q)` in `omega-game-engine`.

## How it works
### Determining matching preset
1. Iterate through all IDs in `QUALITIES`.
2. For each ID, check every key in the scene's quality object (`s`).
3. For each key, retrieve the expected value using `SceneQualityEditor.presetValue(id, k)`.
4. If the expected value is undefined, or the scene value is undefined, or `QualityValue.same(s[k], want)` is true, continue checking other keys.
5. If all keys pass the check (`ok` is true), return the ID.
6. If the loop finishes without a match, return `null`.

### Reading scene quality
1. Get pipeline settings from `scene.renderPipeline.settings`.
2. Extract terrain, grass, and tree behaviours using `SceneQualityEditor.terrainParts(scene)`.
3. Aggregate common values for `lodBias`, `triplanar`, `grassRadius`, `grassDensity`, `treeDensity`, and `treeShadows` using `SceneQualityEditor.common`.
4. Construct and return the `SceneQuality` object using the pipeline settings and aggregated values.

### Writing a specific quality value
1. Extract terrain, grass, and tree behaviours using `SceneQualityEditor.terrainParts(scene)`.
2. Based on the `SceneQualityKey`, execute a switch:
    - If the key relates to pipeline settings (e.g., `renderScale`), update the corresponding property on `scene.renderPipeline.settings`.
    - If the key relates to terrain/grass/tree properties (e.g., `lodBias`), iterate over the respective components (`terrains`, `grass`, `trees`) and set the property, calling `t.applyLod()` if applicable.

### Applying preview overrides
1. Extract terrain, grass, and tree behaviours using `SceneQualityEditor.terrainParts(scene)`.
2. Apply overrides to pipeline settings (e.g., `renderScale` is scaled using `QualityValue.round(s.renderScale.value * o.renderScale)`).
3. Iterate over terrains, applying scaling/replacement for `terrainLodBias` and `triplanar`.
4. Iterate over grass components, applying scaling for `grassRadius` and `grassDensity`.
5. Iterate over tree components, applying scaling/replacement for `treeDensity` and `treeShadows`.

## Changing it
### Modifying how a specific quality key is written to a component
1. Locate the `switch` statement within `SceneQualityEditor.write`.
2. Add a new `case` for the desired `SceneQualityKey`.
3. Implement the logic to update the specific component (e.g., looping over `terrains` and setting a new property).
4. Ensure the necessary component types (`TerrainBehaviour`, etc.) are imported and available.

### Changing the logic for matching a preset
1. Modify the `SceneQualityEditor.matching` method.
2. Adjust the condition inside the `every` check to change how a match is validated (e.g., changing the comparison logic or adding new checks).
3. Verify that `SceneQualityEditor.presetValue` correctly returns the expected values for the new logic.

## Contracts & pitfalls
- `SceneQualityEditor.common` returns `'mixed'` if any values in the input list differ, which must be handled by consumers expecting a single value.
- `SceneQualityEditor.write` assumes that if a key requires component modification (e.g., `lodBias`), the corresponding components (`terrains`, `grass`, `trees`) exist in the scene structure.
- When applying preview overrides, scaling operations (e.g., `t.lodBias * o.terrainLodBias`) are performed before clamping/rounding, which must be respected.
- `SceneQualityEditor.presetValue` relies on `QUALITY_PRESETS` structure; accessing keys outside of the explicit `switch` statement relies on casting `p.pipeline` as `Record<string, number | boolean>`.

## Configuration
No configuration.
