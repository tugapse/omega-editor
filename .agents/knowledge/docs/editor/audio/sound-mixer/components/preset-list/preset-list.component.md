# PresetListComponent (`src/editor/audio/sound-mixer/components/preset-list/preset-list.component.ts`)

This component manages the UI for displaying, filtering, and interacting with lists of Synth Presets and Sound Pattern Presets within the sound mixer interface.

## Look here to
- How to trigger the creation of a new Synth Preset via the 'Add' button.
- Which inputs (`presets`, `patterns`, `selectedCount`) are required or optional for this component to function.
- How to filter the displayed Synth Presets by category using the category chips.
- Where to find the event emitted when a Synth Preset is dragged onto the timeline.
- How to trigger the saving of a selection of items as a new Sound Pattern.

## Not here
- The definition of `SynthPreset` or `SoundPatternPreset`: see [editor/audio/sound-mixer/synth.types.md](/editor/audio/sound-mixer/synth.types.md).
- The translation functions used for labels and hints: see [i18n/i18n.md](/i18n/i18n.md).
- The logic for handling the actual editing or removal of a preset: this component only emits events (`edit`, `remove`).

## How it works
### Displaying Synth Presets
1. The component initializes with `activeTab` set to 'presets'.
2. It renders the category filter chips based on the `categories` array.
3. The `filteredPresets` computed signal uses `selectedCategory()` to filter the required `presets()` input array.
4. It iterates over `filteredPresets()` to render individual preset items, emitting `dragStart` on drag and `preview` on click.

### Displaying Sound Patterns
1. If `activeTab` is 'patterns', the component renders the pattern list.
2. It checks `selectedCount()` to enable the 'Save as Pattern' button.
3. It iterates over the optional `patterns()` input array to render pattern items, emitting `dragStart` on drag and `previewPattern` on click.

## Changing it
### Adding a new category filter
1. Update the `categories` array in `PresetListComponent` to include the new category object.
2. Ensure the corresponding translation keys are available in the localization system.
3. If the new category requires specific logic, update the filtering logic within `filteredPresets` if necessary.

### Modifying preset interaction events
1. Change the logic or destination handler for the `edit`, `duplicate`, or `remove` outputs.
2. Ensure the emitted preset object conforms to the `SynthPreset` structure defined in [editor/audio/sound-mixer/synth.types.md](/editor/audio/sound-mixer/synth.types.md).

## Contracts & pitfalls
- The `presets` input is required; failure to provide it will result in runtime errors.
- The `remove` button for Synth Presets is disabled if `presets().length <= 1`.
- The 'Save as Pattern' button is disabled unless `selectedCount()` is greater than or equal to 1.
- The component relies on `tr` from `i18n/i18n.ts` for all localized strings; ensure the scope 'editor.sound_mixer.preset_list' is correctly configured.

## Configuration
No configuration.
