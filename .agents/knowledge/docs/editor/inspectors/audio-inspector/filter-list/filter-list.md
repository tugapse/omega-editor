# FilterList (`src/editor/inspectors/audio-inspector/filter-list/filter-list.ts`)

This component manages and displays the ordered list of audio filters applied to an emitter or listener, providing controls for adding, removing, reordering, and applying presets.

## Look here to
- How to add a new filter to the `owner.filters` list via a selection event.
- Where to find the logic for applying a saved project preset to the filter list.
- How to modify the values of individual filter fields (sliders or text inputs) for a specific filter.
- Where the list of available built-in audio filter types is derived from.
- How to save the current state of the filters as a new project preset.

## Not here
- The definition of the `AudioFilter` structure or its properties: defined in `omega-game-engine`.
- The implementation details of how filters are instantiated from JSON data: handled by `ObjectInstanciator.instanciateObjectFromJsonData`.
- The logic for generating filter field configurations from a filter instance: handled by `FilterFields.of(filter)`.

## How it works
### Initialization and Data Binding
1. The component initializes by reading the `owner.filters` array via the `@Input() owner`.
2. The `rows` getter checks if the `rowCache` is stale (i.e., if the input `filters` array length or content has changed).
3. If stale, `rowCache` is rebuilt: each `AudioFilter` is mapped to a row object, determining if it is an `UnknownAudioFilter`, and generating associated `FilterField` objects using `FilterFields.of(filter)`.

### Adding a Filter
1. The `add(event)` method captures a selection event.
2. It instantiates an `AudioFilter` object using `ObjectInstanciator.instanciateObjectFromJsonData` based on the selected value.
3. If successful, the new filter is appended to `this.owner.filters`.

### Applying a Preset
1. The `usePreset(event)` method reads the selected value.
2. If the value starts with `OWN` (e.g., `project:`), it retrieves the project's saved filters using `this.project.filtersOf()`.
3. Otherwise, it creates a new set of filters using `AudioFilterPresets.create(value)`.
4. The `owner.filters` is replaced with the selected set.

### Saving a Preset
1. The `savePreset()` method checks if `newPreset` is set and trimmed.
2. If a valid name exists, it calls `this.project.savePreset(name, this.owner.filters)` to persist the current filter state.

### Reordering Filters
1. The `move(index, by)` method creates a copy of `this.owner.filters`.
2. It uses `splice` to remove the filter at `index` and then inserts it at `index + by` to achieve the move.
3. The `owner.filters` is updated with the reordered array.

### Modifying Filter Values
1. `slide(filter, field, event)` updates a filter property using `FilterFields.fromSlider` based on the input event value.
2. `type(filter, field, event)` handles text input: if `field.kind` is 'text', it sets the value directly; otherwise, it parses the input as a number, clamps it between `field.min` and `field.max`, and updates the input element's value to reflect the clamped value.

## Changing it
### Adding a new built-in filter type
1. Define the new filter type and its associated metadata within `omega-game-engine`.
2. Update `AUDIO_FILTER_PRESETS` if the new filter should be available as a preset.
3. Update `FilterFields.label` or related logic if the new filter requires custom field definitions.

### Changing preset application logic
1. Modify the logic within `usePreset(event)` to handle a new type of preset identifier (e.g., a third-party preset source).
2. If a new source is introduced, ensure `this.project.filtersOf()` or `AudioFilterPresets.create()` can handle the new identifier format.

### Customizing filter field behavior
1. Modify `FilterFields.of(filter)` or `FilterFields.sliderRange(f)` to change how fields are generated for specific filter types.
2. If the input type needs to change (e.g., from slider to range input), update the logic in `slide` and `type` accordingly, potentially adding new `field.kind` checks.

## Contracts & pitfalls
- The `owner` input must always be provided and must contain a valid `filters: AudioFilter[]` array.
- The `rowCache` relies on strict equality checks (`r.filter !== filters[i]`) for cache invalidation; changes to filter objects without changing their identity will not trigger a rebuild.
- `slide` and `type` methods assume that `field.min` and `field.max` are correctly defined on the `FilterField` structure when used for clamping.
- `usePreset` relies on the `OWN` prefix (`project:`) to distinguish between project-specific and built-in presets.

## Configuration
No configuration.
