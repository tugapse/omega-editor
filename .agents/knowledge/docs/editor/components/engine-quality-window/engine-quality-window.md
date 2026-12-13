# EngineQualityWindow (`src/editor/components/engine-quality-window/engine-quality-window.ts`)

This file manages the UI and logic for the Engine Quality window, allowing users to adjust rendering quality settings either for the editor's live preview or for the actual scene being edited.

## Look here to
- How to switch between 'preview' and 'scene' quality modes in the window.
- Where to find the predefined quality presets and how to apply them.
- How to programmatically open or focus the Engine Quality window.
- How to modify the specific quality fields (e.g., 'renderScale', 'shadowMapSize') for either preview or scene.
- Where the frame rate graph is drawn and how to adjust its rendering logic.

## Not here
- The definitions of quality settings keys or types: found in [editor/quality/quality-model.md](/editor/quality/quality-model.md).
- The service responsible for reading/writing scene values: [editor/services/engine-quality.service.md](/editor/services/engine-quality.service.md).
- The service providing real-time frame statistics: [editor/services/frame-stats.service.md](/editor/services/frame-stats.service.md).
- The implementation of the window opening mechanism: [editor/services/window.service.md](/editor/services/window.service.md).

## How it works
### Initialization and Lifecycle
1. The `EngineQualityWindow` constructor calls `refreshScene()` to load initial scene values.
2. `ngAfterViewInit` sets up two asynchronous loops:
    a. A `requestAnimationFrame` loop runs to draw the frame time graph (`drawGraph`).
    b. A `setInterval` loop runs every 500ms, calling `refreshScene()` and marking the component for change detection.
3. `ngOnDestroy` cancels both the animation frame and the interval timer.

### Updating Scene Values
1. `refreshScene()` reads the current scene values via `this.quality.readScene()`.
2. It then checks if the current scene values match a known preset using `matchingScene()` and updates `this.reference.scene` if a match is found.
3. It also checks the current preview settings against presets using `matchingPreview()` and updates `this.reference.preview`.

### User Interaction Flow (Setting a Value)
1. A user interacts with a field (e.g., via `setNumber`, `setToggle`, or `setSelect`).
2. The appropriate setter calls `this.set(f, value)`.
3. If `this.mode` is 'scene', `this.quality.setScene(key, value)` is called, followed by `this.refreshScene()`.
4. If `this.mode` is 'preview', `this.quality.setPreview(key, value)` is called.

### Applying Presets
1. `applyPreset(q)` sets the provided `RenderQuality` object `q` as the new reference (`this.reference[this.mode] = q`).
2. If in 'preview' mode, `this.quality.applyPreviewPreset(q)` is called.
3. If in 'scene' mode, `this.quality.applyScenePreset(q)` is called, followed by `this.refreshScene()`.

## Changing it
### Changing the default quality groups or fields
1. Modify the `QUALITY_GROUPS` constant array in this file to add, remove, or alter groups and fields.
2. If adding new fields, ensure the corresponding `SceneQualityKey` or `keyof QualityOverrides` exists in [editor/quality/quality-model.md](/editor/quality/quality-model.md).
3. Update the internationalization keys referenced in the `get label()` and `get hint()` accessors using the `tr()` function from `i18n/i18n.ts`.

### Modifying how preview overrides are calculated
1. Change the logic within `raw(f)` to alter how the value is retrieved when `this.mode === 'preview'`.
2. If changing the logic for how the slider defaults when no override exists, modify `sliderValue(f)`.

### Adjusting graph rendering parameters
1. Modify the `drawGraph()` method to change the time window (currently 10 seconds) or the target FPS lines (currently 60 and 30 FPS).
2. Adjust the scaling logic within `drawGraph()` if the visual representation of frame times needs recalibration.

## Contracts & pitfalls
- The `QualityField` structure dictates whether a setting is applied to the scene (`f.scene`) or the preview (`f.preview`). Ensure both structures are correctly populated if both modes are intended to use the field.
- When setting a numeric value, the input is clamped between `spec.min` and `spec.max` *before* being scaled by `spec.factor` in `setNumber`.
- The `raw(f)` method returns `undefined` if the value is unset/not available in the current mode, which is used by `missing(f)` and `differs(f)`.
- The `differs(f)` method relies on `matchingPreview` and `matchingScene` from [editor/quality/quality-model.md](/editor/quality/quality-model.md) to establish the baseline for comparison.
- The component relies on `requestAnimationFrame` and `setInterval` being managed correctly via `ngOnDestroy` to prevent memory leaks.

## Configuration
No configuration.
