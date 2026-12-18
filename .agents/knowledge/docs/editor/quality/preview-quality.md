# PreviewQuality (`src/editor/quality/preview-quality.ts`)

This file manages the logic for generating, cleaning, matching, and migrating quality settings overrides used for editor previews based on defined quality presets.

## Look here to
- How to generate `QualityOverrides` from a specific `RenderQuality` preset.
- How to determine which `RenderQuality` preset matches a given set of `QualityOverrides`.
- How to convert an older viewport quality structure into the current `QualityOverrides` format.
- What the differences are between a preset-based override and a manually provided override.

## Not here
- The definition of the `RenderQuality` presets themselves (see `omega-game-engine`).
- The specific structure of the old viewport quality object (used in `migrate`).
- The implementation details of `QualityValue.round` or `QualityValue.same` (see `omega-game-engine`).

## How it works
### Generating overrides from a preset
1. Call `PreviewQuality.preset(q)` with a `RenderQuality` preset `q`.
2. This function calculates ratios between the preset `p` and the `High` preset (`h`) for specific values (e.g., `renderScale`, `shadowDistance`).
3. It constructs a raw `QualityOverrides` object containing these calculated ratios and direct values.
4. The raw object is passed to `PreviewQuality.clean()` to remove any entries where the calculated value was `undefined` or `null`.

### Matching overrides to a preset
1. Call `PreviewQuality.matching(o)` with a `QualityOverrides` object `o`.
2. The input `o` is first cleaned using `PreviewQuality.clean(o)`.
3. The function iterates through all IDs in `QUALITIES`.
4. For each ID, it generates the corresponding preset overrides using `PreviewQuality.preset(id)`.
5. It compares every key present in both the input overrides and the generated preset overrides using `QualityValue.same(mine[k], p[k])`.
6. If all keys match, the corresponding `id` is returned; otherwise, the loop continues or `null` is returned.

### Migrating old quality settings
1. Call `PreviewQuality.migrate(old)` with an optional old quality object.
2. If `old` is undefined, an empty object `{}` is returned.
3. If `old` exists, a raw object is constructed, applying specific default checks: `renderScale` defaults to `undefined` if not set or is `1`; `dynamicResolution` defaults to `undefined` if false; `terrainDetailDistance` defaults to `undefined` if not set or is `150`.
4. The resulting raw object is passed to `PreviewQuality.clean()` to finalize the `QualityOverrides`.

## Changing it
### Adjusting how preset ratios are calculated
1. Modify the ratio calculation logic inside `PreviewQuality.preset(q)` to change how the ratio between the preset `p` and the `High` preset `h` is determined.
2. Ensure the `ratio` helper function correctly handles division by zero or near-zero values as implemented.

### Changing the migration logic for old settings
1. Modify `PreviewQuality.migrate(old)` to change the default values or conditions for omitting settings from the old structure.
2. If changing the logic, ensure the resulting `QualityOverrides` structure remains compatible with how `PreviewQuality.matching` consumes it.

## Contracts & pitfalls
- `PreviewQuality.preset` relies on `QUALITY_PRESETS` containing valid entries for all `RenderQuality` values, especially `RenderQuality.High`.
- `PreviewQuality.matching` requires that `QualityValue.same` accurately reflects equality across all types present in `QualityOverrides`.
- `PreviewQuality.migrate` assumes that `1` for `renderScale` and `150` for `terrainDetailDistance` represent the desired default/omitted state in the old structure.
- The `clean` method strictly removes `undefined` and `null` values; any other falsy value (like `0` or `false`) will be retained.

## Configuration
No configuration.
