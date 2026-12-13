# Quality Model (`src/editor/quality/quality-model.ts`)

This file defines the data structures and logic for managing rendering quality settings, including presets, scene-specific quality states, and the conversion between preview overrides and actual scene properties.

## Look here to
- How to calculate the `QualityOverrides` that correspond to a specific `RenderQuality` preset.
- How to read all current quality settings from a `Scene` object into a `SceneQuality` structure.
- How to apply a `QualityOverrides` object onto an existing `Scene` using multipliers and replacements.
- How to determine which `RenderQuality` preset best matches the current settings of a given `SceneQuality`.
- How to capture and restore the state of terrain, grass, and tree behaviours within a `Scene` using `SceneQualitySnapshot`.

## Not here
- The definition of `Scene` or its pipeline settings: these are imported from `omega-game-engine`.
- The implementation of `TerrainBehaviour`, `TerrainGrassBehaviour`, or `TerrainVegetationBehaviour`: these are imported from `omega-game-engine`.
- The translation strings used for quality labels: these are managed by `i18n/i18n.ts`.

## How it works
### Generating Preview Presets
1. Iterate through `QUALITIES` to generate a `QualityOverrides` object for each `RenderQuality` using `previewPreset(q)`.
2. `previewPreset` calculates ratios between the preset's values and the 'High' preset's values, using a helper function `ratio` to return `undefined` if the ratio is effectively 1.
3. The resulting overrides are cleaned using `clean` to remove `undefined` or `null` values.

### Reading Scene Quality
1. Call `terrainParts(scene)` to extract all `TerrainBehaviour`, `TerrainGrassBehaviour`, and `TerrainVegetationBehaviour` instances from the `Scene` objects.
2. Extract pipeline settings from `scene.renderPipeline.settings` and `scene.renderPipeline.settings.targetFrameRate.value`.
3. Use `common` to aggregate values (e.g., `lodBias`, `grassRadius`) across all found terrain/grass/tree parts, resulting in a single value or `'mixed'` if they differ.
4. Construct and return the `SceneQuality` object.

### Applying Preview Overrides to Scene
1. Call `terrainParts(scene)` to get the components to modify.
2. Check each key in the input `QualityOverrides` (`o`).
3. If a key is present in `o`, apply the change to the corresponding part of the scene settings or component:
    - For pipeline settings, values are clamped and multiplied/set directly.
    - For terrain/grass/tree components, the value is multiplied by the override factor (e.g., `t.lodBias = round(t.lodBias * o.terrainLodBias)`).

### Restoring Scene Quality from Snapshot
1. Iterate over the `pipeline` entries in the `SceneQualitySnapshot` and call `writeSceneQuality` to update pipeline settings.
2. Iterate over the recorded terrains, grass, and trees in the snapshot, directly setting their properties (`lodBias`, `radius`, `density`, etc.) and calling necessary update methods (`t.applyLod()`).

## Changing it
### Adjusting how `previewPreset` calculates ratios
1. Modify the `ratio` helper function within `previewPreset` if the tolerance for floating-point comparison (`1e-6`) needs adjustment.
2. Ensure that the base preset used for comparison (`QUALITY_PRESETS[RenderQuality.High]`) accurately reflects the desired baseline.

### Modifying how scene values are aggregated
1. Change the logic within the `common` function if the definition of "mixed" (i.e., differing values) needs to change.
2. Update the mapping within `readSceneQuality` if new terrain/grass/tree properties need to be included in the `SceneQuality` structure.

### Implementing a new quality setting in `SceneQuality`
1. Add the new property to the `SceneQuality` interface.
2. Update `terrainParts` or `readSceneQuality` to extract the new value from the `Scene` components.
3. Update `writeSceneQuality` to handle setting this new value on the relevant scene component(s).
4. Update `previewPreset` and `matchingPreview` to handle the new setting's relationship to presets.

## Contracts & pitfalls
- `previewPreset` assumes that `QUALITY_PRESETS[RenderQuality.High]` exists and is the correct baseline for ratio calculations.
- `matchingScene` relies on `same` function for floating-point comparisons; small numerical differences might cause a mismatch.
- `writeSceneQuality` assumes that if a value is passed for a terrain property (e.g., `lodBias`), all terrains in the scene should receive that value, unless the key is `undefined` in the input.
- `copyPreviewToScene` uses clamping logic for certain values (e.g., `renderScale` between 0.25 and 2), which must be respected when defining presets.

## Configuration
No configuration.
