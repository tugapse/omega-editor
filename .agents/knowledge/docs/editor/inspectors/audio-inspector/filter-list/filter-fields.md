# FilterFields (`src/editor/inspectors/audio-inspector/filter-list/filter-fields.ts`)

This file defines the structure for editing audio filter parameters, providing standardized field definitions and logic to map between raw filter values and UI slider representations.

## Look here to
- determine the display label for a known engine filter class name.
- generate the list of editable fields for an `AudioFilter` instance.
- understand how logarithmic scaling is applied when mapping values to a slider.
- find the predefined field configurations for standard filters like `LowPassFilter` or `EchoFilter`.

## Not here
- the definition of `AudioFilter` itself (it is imported from `omega-game-engine`).
- the translation mechanism used for filter labels (handled by `scoped` from [i18n/i18n.md](/i18n/i18n.md)).

## How it works
### Getting the label for a known filter
1. Check if the `className` exists in the `KNOWN` record.
2. If found, return the result of `known.label()`.
3. If not found, attempt to convert the `className` (removing "Filter" suffix and inserting spaces between camelCase parts) to a readable string.
4. If string conversion fails, return the original `className`.

### Generating fields for an AudioFilter
1. Check if the `filter.className` exists in the `KNOWN` record.
2. If found, return the predefined fields from `known.fields()`.
3. If not found, iterate over all properties of the `filter` object.
4. Skip properties starting with `_`, or named `enabled` or `name`.
5. Determine the `kind` (`number`, `toggle`, or `text`) based on the property's JavaScript type.
6. If a `kind` is determined, push a new `FilterField` containing the property key, a lowercased label, and the determined `kind` into the list.
7. Return the constructed list of fields.

### Mapping value to slider position (Logarithmic)
1. Check if the `field` has the `log` property set to true.
2. If true, calculate `Math.log10(Math.max(field.min ?? 1, value))`.
3. If false, return the `value` directly.

### Mapping slider position to value (Logarithmic)
1. Check if the `field` has the `log` property set to true.
2. If true, calculate `Math.round(Math.pow(10, position))`.
3. If false, return the `position` directly.

### Determining slider range
1. Check if the `field` has the `log` property set to true.
2. If true, return `{ min: Math.log10(field.min!), max: Math.log10(field.max!), step: 0.005 }`.
3. If false, return `{ min: field.min ?? 0, max: field.max ?? 1, step: field.step ?? 0.01 }`.

## Changing it
### Adding a new standard engine filter
1. Define a new `FilterField` configuration using `frequency()`, `resonance()`, or custom fields, ensuring the `log` property is set correctly if needed.
2. Add an entry to the `KNOWN` record for the new filter class name (e.g., `NewFilter`).
3. Provide a label function using `tr('filter.new_filter')` within the `KNOWN` entry.
4. Supply the fields array using `fields: () => [...]` within the `KNOWN` entry.

### Customizing a known filter's fields
1. Locate the existing entry in the `KNOWN` record (e.g., `LowPassFilter`).
2. Modify the `fields: () => [...]` array to include or replace existing `FilterField` definitions.
3. If the change affects how the UI renders the field, ensure the `kind`, `min`, `max`, or `log` properties are updated correctly.

## Contracts & pitfalls
- When using `FilterFields.of()` on a custom filter (not in `KNOWN`), the resulting field labels are derived by converting the property name to lowercase and replacing camelCase with spaces, which might not match intended UI naming conventions.
- `FilterFields.toSlider()` requires `field.min` to be defined if `field.log` is true, otherwise it defaults to 1 in the calculation.
- `FilterFields.sliderRange()` assumes that if `field.log` is true, `field.min` and `field.max` are present (using `field.min!`).
- The `KNOWN` record relies on the `tr` function from `scoped` to resolve display names; if the translation key is missing, the label will be empty or based on the fallback logic.

## Configuration
No configuration.
