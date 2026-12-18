# ReliefOptions (`src/editor/terrain/relief/relief-options.ts`)

This file defines the structure, default values, presets, and utility methods for managing and manipulating numerical parameters that control terrain relief generation.

## Look here to
- How do I load a set of relief settings from saved data, ensuring defaults are applied?
- Where are the predefined relief presets (like 'mountains' or 'hills') defined and how are they accessed?
- What are the specific numerical ranges (min/max/step) for each adjustable relief parameter in the UI?
- How can I programmatically match a set of settings to one of the predefined presets?
- How is a raw relief value formatted for display in the editor UI (e.g., as a percentage or with units)?

## Not here
- The actual terrain height field data structure: this is managed by `TerrainRelief.heightField`.
- The definition of the underlying engine options: this relies on `ReliefFieldOptions` from `omega-game-engine`.
- The translation strings used for labels and hints: these are managed via `scoped` from `../../../i18n/i18n`.

## How it works
### Constructing Settings from Saved Data
1. Initialize `out` using `RELIEF_DEFAULT`.
2. If `saved` data is provided, iterate over all keys in `RELIEF_DEFAULT`.
3. For each key, if the corresponding value in `saved` is a finite number, update `out` with that value.
4. Return the resulting `ReliefSettings` object.

### Applying a Preset
1. Find the preset in `RELIEF_PRESETS` matching the provided `id`.
2. If found, return a new object merging the preset's `settings` with the original `settings.seed`.
3. If not found, return the original `settings` object unchanged.

### Matching Settings to a Preset
1. Filter the keys of `RELIEF_DEFAULT` to exclude `'seed'`.
2. Iterate through `RELIEF_PRESETS`.
3. For each preset, check if the absolute difference between every corresponding key in the input `settings` and the preset's settings is less than $1e-6$.
4. If a match is found, return the preset's `id`; otherwise, return `null`.

### Formatting a Value
1. Check if the field definition `f` has the `percent` flag set to true; if so, return the value rounded to the nearest whole percent.
2. Check if the field's `step` is greater than or equal to 1; if so, return the value rounded to the nearest whole number, potentially appending the unit if present.
3. Otherwise, return the value formatted to two decimal places.

## Changing it
### Modifying Default Relief Parameters
1. Update the values within the `RELIEF_DEFAULT` constant.
2. If the change affects UI constraints, also update the corresponding `min`, `max`, or `step` values in `RELIEF_GROUPS`.
3. If the change is intended to be a new standard, add it to `RELIEF_PRESETS` or ensure it is covered by the default.

### Adding a New Adjustable Parameter
1. Define the new parameter key in the `ReliefSettings` interface.
2. Add the new key and its default value to `RELIEF_DEFAULT`.
3. Define a new `ReliefField` object for this key, specifying its `min`, `max`, `step`, and `unit` (if applicable).
4. Insert the new `ReliefField` into the appropriate `ReliefGroup` within `RELIEF_GROUPS`.

## Contracts & pitfalls
- `ReliefOptions.from` assumes that any numeric value present in `saved` that is not finite should be ignored, defaulting to `RELIEF_DEFAULT`.
- `ReliefOptions.matchingPreset` relies on a strict floating-point comparison ($\text{abs}(\text{p.settings}[k] - \text{settings}[k]) < 1e-6$); minor precision differences will cause a mismatch.
- `ReliefOptions.format` behavior changes based on `f.step`: steps $\ge 1$ are rounded to integers, while smaller steps use two decimal places.
- The `ReliefPreset` structure intentionally omits `'seed'` from its settings, meaning presets cannot override the seed value when applied via `withPreset`.

## Configuration
No configuration.
