# EngineQualityWindow (`src/editor/quality/engine-quality-window/engine-quality-window.ts`)

This component manages the user interface and logic for adjusting engine quality settings, allowing interaction in either a live scene mode or a preview/profile override mode.

## Look here to
- How do I change the logic for switching between 'preview' and 'scene' modes?
- Where is the definition of all available quality settings groups (`QUALITY_GROUPS`)?
- How can I modify how the frame time graph is drawn or updated?
- What must I know about the `QualityField` structure when implementing a new setting?
- How is the current value determined when the component is in 'preview' mode versus 'scene' mode?
- Where is the logic to apply a preset quality to the current view?

## Not here
- The definition of specific quality settings keys (e.g., `SceneQualityKey`): see [editor/quality/quality-model.md](/editor/quality/quality-model.md).
- The service responsible for reading/writing live scene values: see [editor/quality/engine-quality.service.md](/editor/quality/engine-quality.service.md).
- The logic for matching current values to presets: see [editor/quality/scene-quality-editor.md](/editor/quality/scene-quality-editor.md) and [editor/quality/preview-quality.md](/editor/quality/preview-quality.md).
- The UI component for managing quality profiles: see [./quality-profiles-bar/quality-profiles-bar.md](/editor/quality/engine-quality-window/quality-profiles-bar/quality-profiles-bar.md).

## How it works
### Initialization and Lifecycle
1. The component initializes by calling `refreshScene()` to load initial scene values.
2. An `effect` runs to trigger `this.profiles.reload()` if the mode is 'profile'.
3. A second `effect` monitors `this.quality.mode()` to update the view using `ViewQuality.edit()`.
4. `ngAfterViewInit` starts the animation loop (`requestAnimationFrame`) for the graph and sets up a 500ms interval timer to periodically call `refreshScene()` and mark for check.
5. `ngOnDestroy` cleans up the animation frame and the interval timer, and calls `ViewQuality.edit(null)` and `this.profiles.flush()`.

### Value Retrieval and Display
1. To get the raw value, `raw(f)` checks `this.mode`: if 'scene', it returns `this.sceneValues?.[f.scene.key]`; otherwise, it returns the override from `this.overrides[f.preview!.key]`.
2. `shown(f)` calculates the displayed value by taking the raw value, applying the `spec.factor`, and rounding.
3. `sliderValue(f)` determines the value for the slider, prioritizing the shown value, then checking for an override, and finally falling back to the scene value or the field's minimum (`spec.min ?? 0`).

### Setting Values
1. `setNumber(f, e)` parses the input, clamps the value between `spec.min` and `spec.max`, and calls `this.set(f, clamped / (spec.factor ?? 1))`.
2. `setToggle(f, e)` sets the value based on the input element's checked state or value.
3. `setSelect(f, e)` sets the value by parsing the selected option's value as a number or `undefined`.
4. `set(f, value)` applies the change: if 'scene' mode, it calls `this.quality.setScene()` and refreshes; if 'profile' mode, it updates `this.profiles.change()`; otherwise, it calls `this.quality.setPreview()`.

### Preset Application
1. `matching` determines the relevant preset (`RenderQuality`) by calling `SceneQualityEditor.matching(this.sceneValues)` in scene mode or `PreviewQuality.matching(this.overrides)` in preview mode.
2. `applyPreset(q)` sets the reference for the current mode (`this.reference[this.mode] = q`) and calls the appropriate service method (`applyPreviewPreset`, `applyScenePreset`) or updates the profile.

## Changing it
### Adding a new quality setting group
1. Define a new `QualityGroup` object, including its `id`, `label`, and an array of `QualityField`s.
2. Populate the `fields` array with new `QualityField` definitions, ensuring `scene` and/or `preview` specifications are correctly defined using keys from [editor/quality/quality-model.md](/editor/quality/quality-model.md).
3. Add the new group to the `QUALITY_GROUPS` array.
4. Update the corresponding translation keys in the i18n system if necessary.

### Modifying how preview overrides are applied
1. Locate the `set(f, value)` method.
2. Change the logic within the `else` block (where `this.mode` is not 'scene' or 'profile') to call a different method on `this.quality` or update `this.overrides` differently.
3. Ensure that `this.refreshScene()` is called if the change should immediately reflect in the scene state.

## Contracts & pitfalls
- The `raw(f)` method relies on `f.preview!` existing if the mode is 'preview'.
- The `differs(f)` method uses a small epsilon (`1e-6`) for floating-point comparison when comparing scene values against presets.
- The animation loop (`drawGraph`) runs outside of Angular's change detection and must be managed carefully via `requestAnimationFrame` and `window.setInterval`.
- Changes to `QUALITY_GROUPS` must maintain consistency between the `scene` and `preview` specifications for each field to ensure correct behavior in both modes.

## Configuration
No configuration.
