# TerrainReliefGenerator (`src/editor/terrain/inspector/components/relief-generator/terrain-relief-generator.ts`)

This component manages the UI and logic for generating and previewing terrain relief based on user inputs, handling preset application, seed control, and preview rendering.

## Look here to
- How do I change the logic for applying a predefined relief preset using `applyReliefPreset`?
- Where is the code to update terrain relief values when a user interacts with a slider (`setRelief`)?
- How can I trigger a terrain generation run, including optional erosion steps (`generate`)?
- Which parts of the component handle the visual preview rendering onto the canvas (`drawPreview`)?
- How is the terrain generation process canceled mid-run (`cancel`)?

## Not here
- The definition of relief options and presets: found in [editor/terrain/relief/relief-options.md](/editor/terrain/relief/relief-options.md).
- The implementation details of the relief generation job: found in [editor/terrain/jobs/relief-job.md](/editor/terrain/jobs/relief-job.md).
- The implementation details of the erosion job: found in [editor/terrain/jobs/erosion-job.md](/editor/terrain/jobs/erosion-job.md).
- The definition of the preview rendering logic: found in [editor/terrain/relief/relief-preview-renderer.md](/editor/terrain/relief/relief-preview-renderer.md).

## How it works
### Initializing State Subscription
1. `ngOnInit` subscribes to `state.previewChanged$` in `TerrainInspectorStateService`.
2. Upon receiving a state change notification, `schedulePreview` is called to trigger a redraw.

### Preview Rendering Flow
1. `schedulePreview` cancels any existing animation frame and schedules a new one using `requestAnimationFrame` to call `drawPreview`.
2. `drawPreview` checks for grid existence and canvas element availability.
3. It calculates the area, retrieves grid overrides, and determines the blending function based on `state.activeMask()`.
4. `ReliefPreviewRenderer.relief` is called with current relief settings, area, canvas dimensions, biomes, overrides, and the calculated blend.
5. The resulting image data is drawn onto the canvas context, and `previewRange` is updated, followed by calling `cdr.detectChanges()`.

### Terrain Generation Flow
1. `generate` checks if `state.busy` is true; if so, it returns early.
2. It saves the current terrain state (`terrain.history.save(c)`).
3. It executes a job chain using `state.runJob('generate', FrameJob.chain([...]))`.
4. The chain first runs `ReliefJob.steps()` (weight 1).
5. If erosion rules exist (`er?.afterGenerate`), `ErosionJob.steps()` runs next (weight 2).
6. In the `finally` block, `terrain.endStroke()` is called, and if `ok` is false, `terrain.undo()` is executed.
7. If successful (`ok` is true), `terrain.relief` is updated with `options`, and state change notifications are triggered.

## Changing it
### Modifying how relief values are set via UI
1. Modify the `setRelief` method to change how the input value `v` is processed (e.g., changing rounding logic or type coercion).
2. Ensure `this.state.requestPreview()` is called after updating `this.state.relief` to reflect the change visually.

### Implementing a custom terrain generation step
1. Modify the `generate` method to inject a new job step into the `FrameJob.chain`.
2. Ensure the new job adheres to the expected interface used by `ReliefJob` or `ErosionJob`.
3. If the new step requires state persistence, ensure `terrain.history.save(c)` and `terrain.endStroke()` correctly bracket the new step.

## Contracts & pitfalls
- The component relies on `TerrainInspectorStateService` to manage all state changes; direct manipulation of `this.state.relief` outside of setters like `setRelief` or `applyReliefPreset` may bypass necessary preview updates.
- `generate()` assumes that if `ok` is false, `terrain.undo()` correctly reverts the state, which is dependent on the implementation of `TerrainGrid.undo()`.
- The preview rendering relies on `state.activeMask()` returning a valid mask object or `null` to calculate the blend correctly.
- `ngOnDestroy` must be called to prevent memory leaks by unsubscribing `previewSub` and cancelling `previewFrame`.

## Configuration
No configuration.
