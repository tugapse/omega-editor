# PreviewQuality (`src/editor/quality/preview-quality.ts`)

This file manages the calculation, comparison, and migration of quality settings used for editor previews, deriving overrides from defined quality presets.

## Look here to
- How to generate `QualityOverrides` from a specific `RenderQuality` preset.
- How to determine which `RenderQuality` preset best matches a given set of `QualityOverrides`.
- How to convert an old viewport quality object structure into the current `QualityOverrides` format.
- What settings are automatically omitted or calculated when generating overrides from a preset.

## Not here
- The definition of available quality presets (`QUALITY_PRESETS` in `omega-game-engine`).
- The structure or definition of `RenderQuality` itself.
- The logic for comparing specific quality values (`QualityValue.same`).

## How it works
### Generating Overrides from Preset
1. Call `PreviewQuality.preset(q)` with a `RenderQuality` preset `q`.
2. The method calculates ratios between the preset's values and the `RenderQuality.High` preset's values using a helper function that returns `undefined` if the ratio is effectively 1.
3. The resulting object is passed to `PreviewQuality.clean()` to remove any `undefined` or `null` entries.

### Matching Overrides to Preset
1. Call `PreviewQuality.matching(o)` with a `QualityOverrides` object `o`.
2. The input `o` is first cleaned using `PreviewQuality.clean(o)`.
3. The code iterates through every ID in `QUALITIES`.
4. For each ID, it generates the corresponding preset overrides using `PreviewQuality.preset(id)`.
5. It checks if every key present in both the input overrides and the generated preset overrides has matching values using `QualityValue.same()`.
6. If all keys match, the ID is returned; otherwise, the loop continues until all presets are checked, returning `null` if no match is found.

### Migrating Old Viewport Quality
1. Call `PreviewQuality.migrate(old)` with an optional old quality object.
2. If `old` is undefined, an empty `QualityOverrides` object is returned.
3. Otherwise, a new object is constructed, explicitly checking if `old.renderScale` is not 1, if `old.dynamicResolution` is truthy, and if `old.terrainDetailDistance` is not 150, setting the value to `undefined` otherwise.
4. The resulting object is passed to `PreviewQuality.clean()` to remove any `undefined` or `null` entries.

## Changing it
### Adjusting how preset ratios are calculated
1. Modify the ratio calculation logic within `PreviewQuality.preset()` to change the tolerance check (`1e-6`) or the division logic.
2. Ensure that any changes to the ratio calculation are tested against the `RenderQuality.High` preset baseline.

### Changing the migration logic for old settings
1. Modify the conditional checks inside `PreviewQuality.migrate()` to change the default values (e.g., changing `1` to another value for `renderScale`).
2. Verify that the resulting object is correctly cleaned by `PreviewQuality.clean()` to ensure only non-default values persist.

## Contracts & pitfalls
- `PreviewQuality.preset()` relies on `QUALITY_PRESETS` containing entries for all `RenderQuality` values, including `RenderQuality.High`.
- `PreviewQuality.matching()` assumes that if a key exists in both the input and the preset, `QualityValue.same()` provides the correct comparison for equality.
- `PreviewQuality.migrate()` assumes that `renderScale: 1` and `terrainDetailDistance: 150` represent the desired default/omitted state from the old structure.

## Configuration
No configuration.
