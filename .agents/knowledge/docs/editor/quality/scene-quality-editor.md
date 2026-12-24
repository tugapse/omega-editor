# SceneQualityEditor (`src/editor/quality/scene-quality-editor.ts`)

This file provides static methods to read, write, and manipulate quality settings for a scene, allowing synchronization between predefined quality presets, the scene's current state, and component-level overrides.

## Look here to
- How to determine which `RenderQuality` preset matches the current state of a `SceneQuality` object.
- How to extract all `TerrainBehaviour`, `TerrainGrassBehaviour`, and `TerrainVegetationBehaviour` components from a `Scene`.
- How to apply a predefined `RenderQuality` preset directly to a `Scene`.
- How to calculate the aggregated quality settings (`SceneQuality`) from a `Scene` object.
- How to apply preview overrides (`QualityOverrides`) to modify the scene's current settings.

## Not here
- The definition of `RenderQuality` presets: defined in `QUALITY_PRESETS`.
- The specific structure of terrain behaviours: defined in `TerrainParts` interface and related engine types.
- The logic for applying quality to a scene: handled by `scene.applyQuality(q)` on the `Scene` object.

## How it works
### Reading Scene Quality
1. Call `SceneQualityEditor.terrainParts(scene)` to iterate through scene objects and extract all `TerrainBehaviour`, `TerrainGrassBehaviour`, and `TerrainVegetationBehaviour` components into a `TerrainParts` structure.
2. Call `SceneQualityEditor.read(scene)`:
    a. Start with the base settings from `scene.renderPipeline.settings` using `s.pipelineQuality()`.
    b. Use `SceneQualityEditor.common()` on arrays derived from the extracted `TerrainParts` (e.g., `terrains.map((t) => t.lodBias)`) to aggregate values like `lodBias`, `triplanar`, etc.
    c. Combine these aggregated values with direct values from the scene (e.g., `s.targetFrameRate.value`) to construct and return the `SceneQuality` object.

### Matching Preset to Scene State
1. Call `SceneQualityEditor.matching(s)`:
    a. Iterate over all IDs in `QUALITIES`.
    b. For each ID, check every key in the input `SceneQuality` object (`s`).
    c. For a key to match, the preset value (`SceneQualityEditor.presetValue(id, k)`) must either be undefined, or the input scene value (`s[k]`) must match the preset value using `QualityValue.same()`.
    d. If all keys match, return the ID; otherwise, continue iteration.

### Writing/Modifying Scene Quality
1. Call `SceneQualityEditor.write(scene, key, value)`:
    a. Determine if the input `value` is a number or boolean.
    b. Use a `switch` statement on `key` to decide the modification target:
        i. If the key relates to pipeline settings (e.g., `'renderScale'`), modify `scene.renderPipeline.settings`.
        ii. If the key relates to component properties (e.g., `'lodBias'`), iterate over the results of `SceneQualityEditor.terrainParts(scene)` and apply the value to each relevant component (e.g., `t.lodBias = n; t.applyLod();`).

### Applying Preview Overrides
1. Call `SceneQualityEditor.copyPreview(scene, o)`:
    a. Extract `TerrainParts` from the `scene`.
    b. Apply overrides from `o` to `scene.renderPipeline.settings`, using clamping logic for values like `renderScale` and `shadowDistance`.
    c. Iterate over `terrains`, `grass`, and `trees` from `TerrainParts`, applying corresponding overrides from `o` (e.g., `t.lodBias = QualityValue.round(t.lodBias * o.terrainLodBias)`).

## Changing it
### Adjusting how a specific quality setting is aggregated
1. Locate the `SceneQualityEditor.read(scene)` method.
2. Identify the line where the target quality key (e.g., `lodBias`) is calculated using `SceneQualityEditor.common()`.
3. Modify the mapping function passed to `terrains.map(...)` to extract the desired value from the terrain behaviour component.

### Changing how a specific quality setting is written to components
1. Locate the `SceneQualityEditor.write(scene, key, value)` method.
2. Find the `case` corresponding to the desired `SceneQualityKey`.
3. Modify the loop logic within that case to target different components or apply different transformations to the input `value`.

## Contracts & pitfalls
- The `SceneQualityEditor.common` method returns `'mixed'` if any values in the input list differ, which must be handled by calling code if a specific value is expected.
- When using `SceneQualityEditor.write`, applying a value to terrain components (e.g., `'lodBias'`) requires calling `t.applyLod()` immediately after setting the property to ensure the change takes effect in the engine.
- `SceneQualityEditor.presetValue` relies on the structure of `QUALITY_PRESETS` and the specific keys defined within it; modifying presets requires updating this switch statement.
- The `copyPreview` method uses specific clamping logic (e.g., `[0.25, 2]` for `renderScale`) which must be respected when designing overrides.

## Configuration
No configuration.
