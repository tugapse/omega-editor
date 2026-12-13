# PresetListComponent (`src/editor/components/sound-mixer/components/preset-list/preset-list.component.ts`)

This component manages the display and interaction for lists of SynthPresets and SoundPatternPresets within the Sound Mixer, handling filtering, addition, editing, and drag operations.

## Look here to
- change the available categories for filtering SynthPresets
- implement logic for adding a new SynthPreset via the 'Add' button
- modify how SoundPatternPresets are generated from a selection
- adjust the drag-and-drop behavior for SynthPresets or SoundPatternPresets
- change the visual representation or metadata displayed for presets/patterns

## Not here
- the definition of `SynthPreset` or `SoundPatternPreset` structures ([editor/models/synth.types.md](/editor/models/synth.types.md)).
- the internationalization strings used for labels and hints ([i18n/i18n.md](/i18n/i18n.md)).

## How it works
### Initial Load and Tab Selection
1. The component initializes with `activeTab` set to 'presets'.
2. The UI renders the appropriate view based on `activeTab()`: either the SynthPreset list or the SoundPatternPreset list.

### Displaying SynthPresets (activeTab() === 'presets')
1. The component iterates over `categories` to render filter chips.
2. The `filteredPresets()` computed signal determines which presets to display based on `selectedCategory()`.
3. For each preset, the UI renders actions (Edit, Duplicate, Remove) which emit corresponding events.
4. Dragging a preset emits `dragStart`, and clicking emits `preview`.

### Displaying SoundPatternPresets (activeTab() === 'patterns')
1. The UI renders a 'Save as Pattern' button, which is enabled only if `selectedCount()` is greater than 0.
2. The component iterates over `patterns()` to render pattern items.
3. Clicking a pattern emits `previewPattern`, and dragging a pattern emits `patternDragStart`.

## Changing it
### Adding a new SynthPreset
1. Modify the template to change the logic or appearance of the button triggering `add.emit()`.
2. Ensure the calling context handles the `add` output event correctly to create and inject a new `SynthPreset`.

### Modifying Pattern Generation from Selection
1. Change the logic within the handler for `saveSelectionAsPattern.emit()` (in the calling context) to alter how `SoundPatternPreset` is constructed from the current selection count.
2. Update the template to reflect changes in the `selectedCount()` dependency for the button's disabled state.

## Contracts & pitfalls
- The `remove` button for SynthPresets is disabled if `presets().length <= 1`, enforcing a minimum of one preset.
- The `removePattern` button relies on the existence of the pattern in the list to function.
- The `filteredPresets()` computed signal relies on the `category` property existing on `SynthPreset` instances for filtering to work correctly.

## Configuration
No configuration.
