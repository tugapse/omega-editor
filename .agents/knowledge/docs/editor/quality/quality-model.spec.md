# quality-model.spec.ts (`src/editor/quality/quality-model.spec.ts`)

This file contains unit tests for the quality model logic, covering preset generation, scene quality reading/writing across multiple terrains, preview synchronization, and service interactions.

## Look here to
- verify how `previewPreset` calculates values for `RenderQuality.Low` versus `RenderQuality.High`
- test the logic for reading scene quality when terrains have differing values (checking for 'mixed')
- see how `copyPreviewToScene` multiplies density values when copying from a preview
- understand the behavior of `migrateViewportQuality` when converting old settings
- check how `EngineQualityService` persists preview settings in `localStorage`
- confirm that `EngineQualityService.copyPreviewToScene()` clears the preview settings

## Not here
- The actual implementation of quality model functions: these are tested here, not defined ([./quality-model.md](/src/editor/quality/quality-model.md)).
- The definition of `Scene`, `TerrainBehaviour`, or `RenderQuality`: these are imported from `omega-game-engine`.
- The implementation details of `EditorService` or `EditorSettingsService`: these are mocked or tested via integration with the service layer ([@editor/services/editor.service.ts](/src/editor/services/editor.service.md), [@editor/services/editor.settings.ts](/src/editor/services/editor.settings.md)).

## How it works
### Testing Preview Preset Generation
1. Call `previewPreset(RenderQuality.Low)` to get a low-quality preset.
2. Assert `renderScale` is 0.5 and `shadowMapSize` is `ShadowMapSize.Small`.
3. Call `previewPreset(RenderQuality.High)` to get a high-quality preset.
4. Assert `renderScale` and `grassRadius` are undefined for the high preset.
5. Use `matchingPreview` to confirm the preset matches its input quality level.

### Testing Scene Quality Reading and Writing
1. Instantiate a scene with two terrains using `terrainScene()`.
2. Call `readSceneQuality(scene)` and assert `lodBias` is 1.
3. Manually modify `terrains[1].lodBias` to 2.
4. Call `readSceneQuality(scene)` again and assert `lodBias` is 'mixed'.
5. Call `writeSceneQuality(scene, 'lodBias', 0.5)` and assert all terrains reflect the change.
6. Call `writeSceneQuality(scene, 'grassRadius', 30)` and assert all grass instances reflect the change.
7. Assert `scene.renderPipeline.settings.shadowDistance.value` reflects the written value.

### Testing Scene Preset Matching
1. Instantiate a scene with two terrains using `terrainScene()`.
2. Call `matchingScene(readSceneQuality(scene))` to assert it matches `RenderQuality.High`.
3. Apply `RenderQuality.Low` to the scene using `scene.applyQuality(RenderQuality.Low)`.
4. Call `matchingScene(readSceneQuality(scene))` to assert it matches `RenderQuality.Low`.
5. Write an arbitrary value (`grassRadius: 99`) and assert `matchingScene` returns `null`.

### Testing Preview Copying to Scene
1. Instantiate a scene with terrains, grass, and trees using `terrainScene()`.
2. Call `copyPreviewToScene(scene, { ... })` with specific preview values.
3. Assert scene settings (`renderScale`, `shadowsEnabled`, `terrainDetailDistance.value`) match the input preview.
4. Assert terrain/grass/tree specific values (e.g., `lodBias`, `grass[1].density`) are correctly set, noting density multiplication.

### Testing Viewport Quality Migration
1. Call `migrateViewportQuality` with various input objects to confirm correct mapping or empty output.

### Testing EditorSettings Persistence
1. Create an `EditorSettings` object, set its `preview`, and serialize/deserialize it using `fromJson` to confirm persistence.
2. Create an `EditorSettings` object, set `viewportQuality`, and deserialize an object missing the `preview` key to confirm migration logic.

### Testing EngineQualityService State Management
1. Call `service.setPreview('grassRadius', 0.5)` and assert the value is saved in `localStorage`.
2. Call `service.applyPreviewPreset(RenderQuality.Low)` and assert the settings reflect the preset.
3. Call `service.copyPreviewToScene()` while a preview is set, asserting the scene updates and the preview is cleared.
4. Call `service.setScene()` to set a value, modify the scene, then call `service.resetScene()` to assert the scene reverts to its state before the window change.

## Changing it
### Modifying Preview Preset Calculation
1. Locate `previewPreset` usage within the tests.
2. Modify the logic within the actual `quality-model.ts` implementation (not this spec file) to change how `renderScale` or `shadowMapSize` are determined for a specific `RenderQuality`.
3. Update the assertions in `it('preview presets are shares of High, High itself only choices', ...)` to reflect the new expected values.

### Changing Scene Quality Write Behavior
1. Modify the logic in `writeSceneQuality` (in `quality-model.ts`) to change how a single value is applied across multiple terrains.
2. Update the assertions in `it('reads one value for all terrains, mixed when they differ, and writes every one', ...)` to match the new propagation logic.

### Adjusting Preview Synchronization
1. If the requirement changes for `copyPreviewToScene` (e.g., not multiplying density), modify the implementation in `quality-model.ts`.
2. Update the assertions in `it('copying the preview multiplies the scene numbers and replaces its choices', ...)` to reflect the new expected density calculation.

## Contracts & pitfalls
- `readSceneQuality` returns 'mixed' if any terrain's quality setting differs from others.
- `matchingPreview` returns `null` if the input object does not exactly match a defined preset, even if some values are present.
- `copyPreviewToScene` multiplies density values by 2 when copying from a preview preset to the scene.
- `EngineQualityService` relies on `localStorage` being available for preview persistence.
- `Scene.applyQuality(RenderQuality.Low)` is the specific method used to apply a preset to the scene object.

## Configuration
No configuration.
