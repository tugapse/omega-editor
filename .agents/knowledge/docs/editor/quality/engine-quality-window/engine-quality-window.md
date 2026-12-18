# EngineQualityWindow (`src/editor/quality/engine-quality-window/engine-quality-window.ts`)

This component manages the UI and logic for adjusting engine quality settings, allowing users to toggle between editing live scene values or applying temporary preview overrides.

## Look here to
- How to switch the quality window between 'preview' (overrides) and 'scene' (actual scene values)
- Where to find the predefined groups of quality settings like 'shadows' or 'resolution'
- How to programmatically apply a preset quality configuration to the window
- How to read the latest frame statistics for the on-screen graph
- How to handle user input for setting numerical, toggle, or select field values
- Where the logic resides for comparing current values against reference presets

## Not here
- The definition of specific quality settings keys: found in [editor/quality/quality-model.md](/editor/quality/quality-model.md).
- The implementation of scene value persistence and application: handled by [editor/quality/engine-quality.service.md](/editor/quality/engine-quality.service.md).
- The logic for matching values to presets: found in [editor/quality/scene-quality-editor.md](/editor/quality/scene-quality-editor.md) and [editor/quality/preview-quality.md](/editor/quality/preview-quality.md).
- Opening the window interface: managed by [editor/shell/window/window.service.md](/editor/shell/window/window.service.md).

## How it works
### Initialization and Lifecycle
1. The component constructor calls `refreshScene()` to load initial scene values.
2. `ngAfterViewInit()` starts two asynchronous processes outside Angular's zone: an animation loop for `drawGraph()` and a `setInterval` timer that calls `refreshScene()` every 500ms.
3. `ngOnDestroy()` cleans up the animation frame and the interval timer.

### Mode Switching and Value Retrieval
1. `setMode(mode)` updates the internal `mode` state and triggers `refreshScene()`.
2. `fieldsFor(group)` filters fields: if `mode` is 'scene', all fields are returned; if 'preview', only fields with a `preview` definition are returned.
3. `raw(f)` determines the value source: returns `sceneValues?.[f.scene.key]` if in 'scene' mode, or `quality.preview[f.preview!.key]` if in 'preview' mode.
4. `spec(f)` selects the correct specification object (`f.scene` or `f.preview!`) based on the current `mode`.

### User Input Handling
1. `setNumber(f, e)` reads input, clamps the value using `spec(f)` limits, and calls `set(f, clamped / (spec.factor ?? 1))`.
2. `setToggle(f, e)` reads checkbox/select state and calls `set(f, ...)` with boolean or `undefined`.
3. `setSelect(f, e)` reads the selected value and calls `set(f, ...)` with a number or `undefined`.
4. `set(f, value)` applies the value: if in 'scene' mode, it calls `quality.setScene()` and then `refreshScene()`; otherwise, it calls `quality.setPreview()`.

### Preset Management
1. `matching` getter determines the current reference preset by calling `SceneQualityEditor.matching` or `PreviewQuality.matching` based on `mode`.
2. `applyPreset(q)` sets the reference (`this.reference[this.mode] = q`) and calls `quality.applyPreviewPreset(q)` or `quality.applyScenePreset(q)` accordingly.
3. `copyToScene()` executes `quality.copyPreviewToScene()` to commit overrides to the scene and resets the preview reference.

### Graph Drawing
1. `drawGraph()` uses `requestAnimationFrame` to draw the frame time graph onto the canvas element, calculating points from `frames.recent(seconds)`.

## Changing it
### Changing the default quality settings structure
1. Modify the `QUALITY_GROUPS` constant array to add, remove, or alter `QualityGroup` definitions.
2. Update the `QualityField` definitions within the groups, ensuring `scene` and `preview` specifications match the required keys in `QualityOverrides` or `SceneQuality`.
3. Update the corresponding UI template (`./engine-quality-window.html`) to render the new fields.

### Modifying how preview overrides are applied to the scene
1. Modify the `copyToScene()` method to change the sequence of operations or the service calls made to `EngineQualityService`.
2. Ensure `quality.copyPreviewToScene()` correctly reflects the desired data transfer logic within [editor/quality/engine-quality.service.md](/editor/quality/engine-quality.service.md).

### Altering frame graph visualization parameters
1. Modify the `drawGraph()` method to change the time window (`seconds`), the target FPS lines (e.g., `1000 / 60`), or the scaling logic (`top`).
2. Ensure the canvas element (`@ViewChild('graph')`) is correctly referenced in the template.

## Contracts & pitfalls
- When in 'scene' mode, setting a value via `set(f, value)` triggers an immediate `refreshScene()`, which reads the scene state again.
- The `raw(f)` method relies on `f.preview!` existing when `mode` is 'preview'; ensure all fields intended for preview have a `preview` definition.
- The `differs(f)` method uses a small epsilon (`1e-6`) for floating-point comparison when checking scene values against presets; this threshold must be maintained.
- The `sliderValue(f)` fallback logic relies on `spec.min` being present if no override is active in preview mode.
- The `refreshScene()` method relies on `quality.readScene()` returning a non-null `SceneQuality` object to correctly set `this.reference.scene`.

## Configuration
No configuration.
