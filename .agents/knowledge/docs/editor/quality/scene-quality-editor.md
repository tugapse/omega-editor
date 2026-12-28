# SceneQualityEditor (`src/editor/quality/scene-quality-editor.ts`)

This file manages the reading, writing, and matching of scene quality settings, allowing presets to be applied or overridden on a `Scene` object.

## Look here to
- How to determine which `RenderQuality` preset matches a scene's current state (`SceneQuality`).
- How to read all terrain, grass, and tree behaviour components from a `Scene`.
- How to apply a specific `RenderQuality` preset directly to a `Scene`.
- How to apply multiplier/replacement overrides (`QualityOverrides`) to the scene's current settings.
- How to programmatically set a single quality parameter (`SceneQualityKey`) on a scene.

## Not here
- The definition of `TerrainParts` structure: defined in this file, but its components are managed elsewhere.
- The specific logic for how `Scene` applies quality: handled by `scene.applyQuality(q)` on the `Scene` object.
- The definition of `QUALITY_PRESETS` or `QUALITIES`: these data structures are imported from other modules.

## How it works
### Reading Scene Quality
1. Call `SceneQualityEditor.terrainParts(scene)` to extract all `TerrainBehaviour`, `TerrainGrassBehaviour`, and `TerrainVegetationBehaviour` instances from the scene's objects.
2. Call `scene.renderPipeline.settings.pipelineQuality()` to get base pipeline settings.
3. Call `SceneQualityEditor.common()` on arrays of specific values (e.g., `lodBias`, `grassRadius`) extracted from the terrain/grass/tree components.
4. Aggregate these results into a `SceneQuality` object and return it via `SceneQualityEditor.read(scene)`.

### Matching Scene to Preset
1. Iterate through all available `QUALITIES` presets.
2. For each preset, check if every key in the scene's `SceneQuality` object is compatible with the preset using `SceneQualityEditor.presetValue(id, k)`.
3. Compatibility requires the preset value to be undefined, or the scene value to be undefined, or the values to match via `QualityValue.same()`.
4. Return the `id` of the first matching preset, or `null` if none match.

### Writing/Modifying Scene Quality
1. To set a single value, use `SceneQualityEditor.write(scene, key, value)`. This routes the change to either `scene.renderPipeline.settings` or iterates over the extracted terrain/grass/tree components to modify their specific properties.
2. To apply a preset, use `SceneQualityEditor.applyPreset(scene, q)`, which delegates the action to `scene.applyQuality(q)`.
3. To apply overrides, use `SceneQualityEditor.copyPreview(scene, o)`. This iterates over terrain/grass/tree components, applying multipliers or direct replacements based on the `QualityOverrides` structure.

## Changing it
### Modifying how a specific quality key affects terrain components
1. Locate the `switch` statement inside `SceneQualityEditor.write`.
2. Add a new `case` for the desired `SceneQualityKey`.
3. Implement the logic to iterate over the relevant component array (`terrains`, `grass`, or `trees`) and apply the new value, ensuring any necessary side effects (like calling `t.applyLod()` for `lodBias`) are included.

### Changing the logic for matching a scene to a preset
1. Modify the loop within `SceneQualityEditor.matching(s: SceneQuality)`.
2. Adjust the condition within the `every` check to change how `QualityValue.same(s[k], want)` is evaluated, or change the logic for when a preset value is considered "not applicable" (`want === undefined`).

## Contracts & pitfalls
- `SceneQualityEditor.common()` returns `'mixed'` if any values in the input list differ, which is a specific state that consuming code must handle.
- `SceneQualityEditor.write` assumes that if a key is set, the corresponding component exists (e.g., setting `grassRadius` assumes `grass` components were found by `terrainParts`).
- `SceneQualityEditor.copyPreview` uses specific clamping logic (e.g., `[0.25, 2]` for `renderScale`) which must be respected when implementing overrides.
- `SceneQualityEditor.terrainParts` relies on scene objects having a `behaviours` array that contains instances of the specific behaviour types.

## Configuration
No configuration.
