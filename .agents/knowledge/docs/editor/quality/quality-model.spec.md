# quality-model.spec.ts (`src/editor/quality/quality-model.spec.ts`)

This file contains unit tests verifying the logic for quality models, including how preview presets map to quality levels, how scene quality settings are read and written across multiple terrains, and the synchronization between preview settings and the active scene state.

## Look here to
- verify how `PreviewQuality.preset()` maps `RenderQuality` enums to concrete quality values.
- check the logic in `SceneQualityEditor.read()` when terrain properties differ across multiple terrains.
- confirm that `SceneQualityEditor.copyPreview()` correctly applies settings to scene components and calculates density multipliers.
- test the persistence and migration of old viewport quality settings within `EditorSettings.preview`.
- validate the synchronization flow between `EngineQualityService.setPreview()` and `localStorage`.
- ensure `EngineQualityService.resetScene()` correctly reverts scene properties to a baseline.

## Not here
- The definition of `Scene`, `TerrainBehaviour`, or `TerrainGrassBehaviour` structures themselves (these are from `omega-game-engine`).
- The implementation details of how `EditorService` applies quality to the host layer (tested via `EditorService.prototype.applyPreviewQuality`).
- The specific structure of the `EngineQuality` host object (tested via `EngineQuality.host`).

## How it works
### Preview Preset Validation Flow
1. Call `PreviewQuality.preset(RenderQuality.Low)` to get a low preset object.
2. Assert specific values (e.g., `renderScale` is 0.5, `triplanar` is false) match the expected low configuration.
3. Call `PreviewQuality.preset(RenderQuality.High)` to get a high preset object.
4. Assert specific values (e.g., `renderScale` is undefined) match the expected high configuration.
5. Call `PreviewQuality.matching(low)` to confirm the low preset matches `RenderQuality.Low`.
6. Test deviations by calling `PreviewQuality.matching({ ...low, renderScale: 0.6 })` to ensure it returns `null`.

### Scene Quality Reading and Writing Flow
1. Execute `terrainScene()` to create a scene with two terrains.
2. Call `SceneQualityEditor.read(scene)` to get current settings.
3. Assert initial settings (e.g., `lodBias`) are read correctly.
4. Modify a specific terrain property (e.g., `terrains[1].lodBias = 2`).
5. Call `SceneQualityEditor.read(scene)` again and assert the result is `'mixed'`.
6. Call `SceneQualityEditor.write(scene, 'lodBias', 0.5)` to update the scene.
7. Assert that all terrains and grass components reflect the written value (e.g., `terrains.map((t) => t.lodBias)` equals `[0.5, 0.5]`).

### Preview to Scene Copying Flow
1. Execute `terrainScene()` to get scene and components.
2. Call `SceneQualityEditor.copyPreview(scene, { ... })` with a set of preview values.
3. Assert that the scene's render pipeline settings are updated (e.g., `s.renderScale.value` is 0.5).
4. Assert that individual components are updated (e.g., `terrains[0].lodBias` is 0.5).
5. Assert that density calculations correctly incorporate preset multipliers (e.g., `grass[1].density` uses `QUALITY_PRESETS[RenderQuality.High].terrain.grassDensity * 2`).

### EngineQualityService State Synchronization Flow
1. Call `service.setPreview('grassRadius', 0.5)` to set a preview value.
2. Assert that `localStorage` contains the updated preview state.
3. Call `service.applyPreviewPreset(RenderQuality.Low)` to apply a preset.
4. Assert that `PreviewQuality.matching(settings.settings.preview)` returns `RenderQuality.Low`.
5. Call `service.copyPreviewToScene()` to synchronize.
6. Assert that the scene component is updated (e.g., `grass[0].radius` is 30).
7. Assert that the local preview state is cleared (`settings.settings.preview` is `{}`).

## Changing it
### Modifying how mixed quality is reported
1. Locate the test case `it('reads one value for all terrains, mixed when they differ, and writes every one')`.
2. Adjust the expected return value of `SceneQualityEditor.read(scene)` when terrains differ, if the logic needs to change from `'mixed'`.
3. Ensure any related logic in `SceneQualityEditor` handles the new mixed state correctly.

### Changing the default state upon scene reset
1. Locate the test case `it('Reset brings the scene back to its values before the window changed them')`.
2. Modify the expected baseline values (e.g., `expect(grass[0].radius).toBe(60)`) to reflect the new default state after a reset.
3. Verify that `service.applyScenePreset(RenderQuality.Low)` correctly sets the new baseline before the reset is called.

## Contracts & pitfalls
- `SceneQualityEditor.read(scene)` returns `'mixed'` if terrain properties differ across terrains, which is a specific, non-default behavior that must be accounted for by consumers.
- `SceneQualityEditor.copyPreview()` multiplies density values based on preset multipliers; changing these multipliers requires updating `QUALITY_PRESETS`.
- `EngineQualityService.copyPreviewToScene()` explicitly clears the local preview state (`settings.settings.preview = {}`) after synchronization.
- `PreviewQuality.matching()` returns `null` if the input settings object deviates from any known preset, even by a single value change.

## Configuration
No configuration.
