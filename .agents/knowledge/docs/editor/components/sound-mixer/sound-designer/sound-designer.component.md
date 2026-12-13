# SoundDesignerComponent (`src/editor/components/sound-mixer/sound-designer/sound-designer.component.ts`)

This component renders a modal interface allowing users to visually design and configure a `SynthPreset` using various parameters like waveform, frequency, and effects mix.

## Look here to
- How to update the `SynthPreset` draft when a user interacts with a range slider (e.g., frequency or cutoff)?
- Where to find the list of available waveforms for selection?
- How to trigger the saving or previewing of the current sound design?
- What happens when the user presses the Escape key while the designer modal is open?

## Not here
- The definition of `SynthPreset` structure: see [editor/models/synth.types.md](/editor/models/synth.types.md).
- The internationalization translation functions: see [i18n/i18n.md](/i18n/i18n.md).
- The logic for handling the modal backdrop click event: this component emits the `close` event.

## How it works
### Initializing the Draft
1. The component initializes `designerDraft` using the `preset` input value.
2. If the `preset` input changes, `ngOnChanges` detects this and updates `designerDraft` to match the new input value.

### Updating Parameters
1. User input via text fields calls `updateDraft` which delegates to `updateDraftValue` to modify the draft.
2. User input via range sliders calls `updateDraftNumber` which delegates to `updateDraftValue` to modify the draft.
3. User selection via segmented controls or color palette calls `updateDraftValue` to modify the draft.

### Exiting and Saving
1. Clicking the backdrop or pressing Escape calls `close.emit()`.
2. Clicking the "Preview Sound" button calls `preview.emit(designerDraft())`.
3. Clicking the "Save" button calls `save.emit(designerDraft())`.

## Changing it
### Modifying a specific parameter's range limits
1. Locate the relevant `<input type="range">` element in the template.
2. Adjust the `min`, `max`, or `step` attributes on the input element.
3. Ensure the corresponding `keyof SynthPreset` used in `updateDraftNumber` matches the parameter being controlled.

### Adding a new parameter control (e.g., a new slider)
1. Add a new `<div class="form-group">` block in the template, including the label, value display, and range input.
2. Define the new parameter key in `SynthPreset` (in [editor/models/synth.types.md](/editor/models/synth.types.md)).
3. Implement the necessary logic in `updateDraftNumber` or `updateDraftValue` if the type is not covered.

## Contracts & pitfalls
- The component relies on the `preset` input being provided (`required: true`).
- The component uses `ChangeDetectionStrategy.OnPush`, meaning updates must occur via input changes or explicit signal/event emissions to trigger UI refresh.
- The `designerDraft` signal is the single source of truth for the UI state; all inputs must flow through `updateDraftValue` to modify it.
- The `waveform` selection relies on the hardcoded `waveforms` array: `['sine', 'square', 'sawtooth', 'triangle', 'noise']`.

## Configuration
No configuration.
