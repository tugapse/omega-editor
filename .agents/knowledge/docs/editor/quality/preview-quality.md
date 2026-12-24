# PreviewQuality (`src/editor/quality/preview-quality.ts`)

This file provides static methods for calculating, cleaning, matching, and migrating quality settings overrides used in the editor's preview rendering pipeline.

## Look here to
- How do I generate a `QualityOverrides` object based on a specific `RenderQuality` preset?
- How can I check if a given `QualityOverrides` object matches any existing `RenderQuality` preset?
- Where is the logic to convert an old viewport quality structure into the current `QualityOverrides` format?
- How should I remove null or undefined entries from a `QualityOverrides` object?

## Not here
- The definition of `RenderQuality` presets: found in `omega-game-engine`.
- The structure of the quality model: found in `./quality-model`.
- The specific value comparison logic: found in `./quality-value`.

## How it works
### Generating Overrides from Preset
1. Call `PreviewQuality.preset(q)` with a `RenderQuality` preset `q`.
2. The method calculates ratios between the preset's values and the `RenderQuality.High` preset's values for specific settings (e.g., `renderScale`, `shadowDistance`).
3. It then calls `PreviewQuality.clean()` on the resulting object to remove any calculated values that resulted in `undefined`.

### Cleaning Overrides
1. Call `PreviewQuality.clean(o)` with a `QualityOverrides` object `o`.
2. The method iterates over the object entries and constructs a new object containing only key-value pairs where the value is neither `undefined` nor `null`.

### Matching Overrides to a Preset
1. Call `PreviewQuality.matching(o)` with a `QualityOverrides` object `o`.
2. The input `o` is first passed through `PreviewQuality.clean()`.
3. The method iterates through all IDs in `QUALITIES`.
4. For each ID, it generates the corresponding preset overrides using `PreviewQuality.preset(id)`.
5. It checks if every key present in both the cleaned input and the generated preset has matching values using `QualityValue.same()`.
6. If all values match, the ID is returned; otherwise, the loop continues until all presets are checked, returning `null` if no match is found.

### Migrating Old Quality Settings
1. Call `PreviewQuality.migrate(old)` with the optional old quality object.
2. If `old` is undefined, an empty object `{}` is returned.
3. If `old` exists, the method constructs a new object, applying specific logic to omit defaults: `renderScale` is omitted if it is 1; `dynamicResolution` is omitted if false; `terrainDetailDistance` is omitted if it is 150.
4. Finally, `PreviewQuality.clean()` is called on the resulting object.

## Changing it
### Modifying how ratios are calculated in `preset`
1. Locate `PreviewQuality.preset(q)`.
2. Modify the `ratio` helper function or the specific ratio calculations (e.g., `ratio(p.pipeline.renderScale, h.pipeline.renderScale)`).
3. Ensure that the resulting values still conform to the expected structure of `QualityOverrides` expected by `PreviewQuality.clean()`.

### Changing the migration logic in `migrate`
1. Locate `PreviewQuality.migrate(old)`.
2. Adjust the conditional checks for omitting defaults (e.g., changing `old.renderScale !== 1` to a different condition).
3. Verify that the resulting object structure matches the expected input for downstream consumers.

## Contracts & pitfalls
- `PreviewQuality.preset` relies on `QUALITY_PRESETS` containing both the requested preset `q` and the `RenderQuality.High` preset for ratio calculations.
- `PreviewQuality.matching` requires that `QualityValue.same` correctly handles floating-point comparisons, as it is used to determine exact matches between input overrides and generated presets.
- `PreviewQuality.migrate` assumes specific default values (1 for `renderScale`, false for `dynamicResolution`, 150 for `terrainDetailDistance`) when deciding whether to omit a setting.
- The `clean` method strictly removes `undefined` and `null` values; any other falsy value (like `0` or `false`) will be retained.

## Configuration
No configuration.
