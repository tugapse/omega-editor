# TerrainReliefGenerator (`src/editor/terrain/inspector/components/relief-generator/terrain-relief-generator.ts`)

This component manages the UI and logic for generating and previewing terrain relief based on user inputs, handling preset application, seed changes, and rendering previews.

## Look here to
- How do I change the logic for applying a predefined relief preset?
- Where is the code to trigger a terrain preview update when state changes?
- How can I modify the terrain generation process to include erosion after relief generation?
- What inputs control the terrain generation seed?
- How is the preview canvas updated and what data does it use?

## Not here
- The definition of available relief presets: see [editor/terrain/relief/relief-options.md].
- The implementation of the relief generation job: see [editor/terrain/jobs/relief-job.md].
- The implementation of the erosion job: see [editor/terrain/jobs/erosion-job.md].
- The definition of terrain state and its structure: see [editor/terrain/inspector.state.md].

## How it works
### Initializing State Subscription
1. `ngOnInit` subscribes to `state.previewChanged$` from `TerrainInspectorStateService`.
2. Upon receiving a notification, `schedulePreview` is called to queue a preview draw.

### Preview Rendering Flow
1. `schedulePreview` cancels any existing frame and calls `requestAnimationFrame` to execute `drawPreview`.
2. `drawPreview` checks for grid existence and canvas element availability.
3. It calculates the area of the terrain grid and retrieves biome overrides and the active mask.
4. It constructs a blend function based on the active mask, which determines how the preview is weighted.
5. `ReliefPreviewRenderer.relief` is called with current relief options, area, canvas dimensions, biomes, overrides, and the blend function.
6. The resulting image data is put onto the canvas context, and `previewRange` is updated using `tr`.
7. `cdr.detectChanges()` is called to update the view.

### Terrain Generation Flow
1. `generate` checks if `state.busy` is true; if so, it exits.
2. It retrieves current terrain, relief options, active mask, and erosion rules.
3. The terrain stroke is started (`terrain.beginStroke('heights')`) and history is saved.
4. `state.runJob('generate', FrameJob.chain([...]))` executes the job chain:
    a. First job: `ReliefJob` steps are run.
    b. Second job (conditional): If erosion rules exist, `ErosionJob` steps are run.
5. In the `finally` block, if the job succeeded (`ok` is true), `terrain.relief` is updated to the options, and the stroke is ended; otherwise, the stroke is cancelled.
6. `state.notifyHistoryChanged()` and `state.notifySceneEdited()` are called upon completion.

## Changing it
### Modifying the job chain sequence
1. Modify the logic inside `generate()` within `TerrainReliefGenerator`.
2. Adjust the `FrameJob.chain` array passed to `state.runJob`.
3. Ensure that the necessary job classes (`ReliefJob`, `ErosionJob`) are correctly instantiated with the required state data.

### Changing how relief is applied from a preset
1. Modify the `applyReliefPreset(id: string)` method in `TerrainReliefGenerator`.
2. Update the logic within `ReliefOptions.withPreset` in [editor/terrain/relief/relief-options.md] if the preset application logic needs to change.
3. Ensure `state.requestPreview()` is called after updating `this.state.relief`.

## Contracts & pitfalls
- The `generate()` method relies on `state.busy` being accurate to prevent concurrent job execution.
- `generate()` assumes that if `ok` is true, the resulting `options` from `state.reliefOptions()` are the correct final state for `terrain.relief`.
- The `drawPreview()` relies on `this.state.terrain.grid.count` being non-zero to proceed.
- `setRelief` handles rounding for fields where `f.step >= 1`, which must be respected when modifying input values.

## Configuration
No configuration.
