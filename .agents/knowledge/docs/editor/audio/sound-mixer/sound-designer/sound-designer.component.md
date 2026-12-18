# SoundDesignerComponent (`editor/audio/sound-mixer/sound-designer/sound-designer.component.ts`)

This component provides the user interface for designing and configuring a `SynthPreset`, allowing adjustments to synthesis parameters, effects, and color.

## Look here to
- How to change the initial `SynthPreset` loaded into the designer when the component receives new input.
- Where to modify the UI logic for updating a specific parameter (e.g., frequency, distortionMix).
- How to trigger the saving or previewing of the configured `SynthPreset` from the UI.
- Where to add new waveform types to the selection list.

## Not here
- The definition of the `SynthPreset` structure: see [editor/audio/sound-mixer/synth.types.md](/editor/audio/sound-mixer/synth.types.md).
- The internationalization translation functions: see [i18n/i18n.md](/i18n/i18n.md).
- The definition of the `DecimalPipe` used for formatting values.

## How it works
### Initializing Draft State
1. The component initializes `designerDraft` using the incoming `preset` input.
2. If the `preset` input changes, `ngOnChanges` is triggered, which updates `designerDraft` to match the new input value.

### Updating Parameters
1. User interaction (input change or button click) calls either `updateDraft` (for text inputs) or `updateDraftNumber` (for range inputs).
2. Both methods delegate to `updateDraftValue`, which uses `designerDraft.update` to create a new immutable state object containing the updated property.

### Closing/Saving
1. Clicking the close button or pressing Escape triggers `close.emit()`.
2. Clicking the preview button triggers `preview.emit(designerDraft())`.
3. Clicking the save button triggers `save.emit(designerDraft())`.

## Changing it
### Adding a new waveform type
1. Add the new string/type to the `waveforms` array within `SoundDesignerComponent`.
2. Update the template's `@for` loop to include the new type.

### Modifying a parameter's range or step
1. Locate the relevant input element in the template (e.g., `[value]="designerDraft().frequency"`).
2. Adjust the `min`, `max`, or `step` attributes on the corresponding `<input type="range">`.
3. Ensure the associated `updateDraftNumber` call correctly handles the new range boundaries.

## Contracts & pitfalls
- The component relies on the `preset` input being provided (`required: true`).
- State updates must use `updateDraftValue` to maintain the immutability of the `designerDraft` signal.
- Range inputs rely on the `updateDraftNumber` method correctly parsing the event value to a `Number`.
- The component assumes `presetColors` contains valid CSS class names for color selection.

## Configuration
No configuration.
