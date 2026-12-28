# EngineQualityWindow (`src/editor/quality/engine-quality-window/engine-quality-window.ts`)

This component manages the user interface for configuring engine quality settings, allowing switching between editing live scene values, applying preview overrides, or managing saved profiles.

## Look here to
- How to change the logic for when a setting is displayed in 'scene' mode versus 'preview' mode.
- Where to modify the predefined quality groups (`QUALITY_GROUPS`) or add new quality options.
- How to implement a custom preset application flow using `applyPreset`.
- Where the frame time graph drawing logic resides and how to adjust its rendering parameters.
- How to trigger a refresh of the scene values or the matching presets.

## Not here
- The definition of individual quality settings keys (`SceneQualityKey`, `QualityOverrides`) is in [editor/quality/quality-model.md](/editor/quality/quality-model.md).
- The core logic for applying or reading scene values is handled by [editor/quality/engine-quality.service.md](/editor/quality/engine-quality.service.md).
- The logic for matching values to presets is in [editor/quality/scene-quality-editor.ts](/editor/quality/scene-quality-editor.md) and [editor/quality/preview-quality.ts](/editor/quality/preview-quality.md).
- The UI component for managing quality profiles is located at [./quality-profiles-bar/quality-profiles-bar.md](/editor/quality/engine-quality-window/quality-profiles-bar/quality-profiles-bar.md).

## How it works
### Initialization and Lifecycle
1. The component initializes by calling `refreshScene()` to load current scene values.
2. An `effect` runs to trigger `this.profiles.reload()` if the mode is 'profile'.
3. A second `effect` calls `ViewQuality.edit()` to update the view based on the current mode's overrides.
4. `ngAfterViewInit` starts an animation loop using `requestAnimationFrame` for graph drawing and sets up a 500ms interval timer to periodically call `refreshScene()` and mark for check.
5. `ngOnDestroy` cleans up the animation frame and interval timer, and calls `ViewQuality.edit(null)` and `this.profiles.flush()`.

### Setting a Quality Value
1. User input triggers one of `setNumber`, `setToggle`, or `setSelect`.
2. The input handler calls the internal `set(f, value)` method.
3. `set` checks `this.mode`:
    - If 'scene', it calls `this.quality.setScene(key, value)` and then `this.refreshScene()`.
    - If 'profile', it updates the local overrides within `this.profiles.change()`.
    - If 'preview', it calls `this.quality.setPreview(key, value)`.

### Displaying Values
1. To get the raw value, `raw(f)` checks `this.mode`: it returns `this.sceneValues?.[f.scene!.key]` for 'scene' mode, or `this.overrides[f.preview!.key]` for 'preview' mode.
2. To get the displayed value, `shown(f)` calls `raw(f)` and applies the scaling factor from the field's specification (`spec(f)`).
3. To determine the slider position, `sliderValue(f)` checks if `shown(f)` is null; if so, it falls back to the field's minimum or the scene value if not in preview mode.

### Applying Presets
1. `applyPreset(q)` sets the `reference` for the current mode (`this.reference[this.mode] = q`).
2. Based on the mode, it calls `this.quality.applyPreviewPreset(q)`, `this.profiles.applyPreset(q)`, or `this.quality.applyScenePreset(q)` followed by `this.refreshScene()`.

## Changing it
### Modifying the structure of available quality options
1. Update the `QUALITY_GROUPS` constant array in this file.
2. Define new `QualityGroup` objects, ensuring each group has a unique `id`.
3. For each field, define the `scene` and/or `preview` specification objects, referencing keys from [editor/quality/quality-model.ts](/editor/quality/quality-model.ts).
4. If introducing a new option type (e.g., a new `kind`), update the logic in `setNumber`, `setToggle`, and `setSelect` if necessary.

### Changing the refresh interval or graph update rate
1. Modify the interval time in `ngAfterViewInit` for the scene refresh timer (currently 500ms).
2. Modify the time threshold in `ngAfterViewInit` for the graph drawing loop (currently 100ms).

## Contracts & pitfalls
- The `raw(f)` method relies on the presence of `f.scene` or `f.preview` being non-null when `this.mode` is 'scene' or 'preview' respectively, as checked by the ternary operator in `raw(f)`.
- The `set(f, value)` method assumes that if `this.mode === 'scene'`, `f.scene` must exist and be non-null.
- The `differs(f)` method relies on `SceneQualityEditor.presetValue` and `PreviewQuality.preset` correctly mapping the `RenderQuality` object to the field keys.
- The graph drawing logic assumes `window.devicePixelRatio` is available or defaults to 1.

## Configuration
No configuration.
