# QualityModel (`src/editor/quality/quality-model.ts`)

This file defines the available rendering quality presets, the keys used for numerical quality multipliers, and the structure (`SceneQuality`) for all scene-level quality settings.

## Look here to
- Define a new rendering quality preset (e.g., 'Extreme').
- Add a new numerical setting that can be scaled across scenes.
- Understand the structure of settings that control shadow rendering or terrain detail.
- Determine which keys are available for applying multipliers to scene settings.

## Not here
- The actual implementation of rendering using `RenderQuality` is in `omega-game-engine`.
- The translation strings for quality presets are managed by `i18n/i18n.ts` ([i18n/i18n.md](/i18n/i18n.md)).

## How it works
### Defining Quality Presets
1. The `QUALITIES` array is defined, listing available `RenderQuality` IDs.
2. For presets like 'Medium', the label is dynamically retrieved using the scoped translation function `tr` from `i18n/i18n`.

### Defining Multipliers
1. The `MULTIPLIER_KEYS` array is defined, listing specific scene settings that can be scaled.
2. The `MultiplierKey` type is derived from this array to ensure type safety when referencing these keys.

### Defining Scene Quality Structure
1. The `SceneQuality` interface defines the complete set of configurable parameters for a scene, including boolean flags, numbers, and optional 'mixed' or undefined states for granular control.

## Changing it
### Adding a new quality preset
1. Add a new object to the `QUALITIES` array, providing a `RenderQuality` ID and a label (using `tr` if localization is required).
2. Ensure the corresponding translation key exists in the localization system.

### Adding a new scalable setting
1. Add the new setting name to the `MULTIPLIER_KEYS` array.
2. Add the corresponding property (with appropriate type) to the `SceneQuality` interface.

## Contracts & pitfalls
- The `QUALITIES` array relies on `RenderQuality` from `omega-game-engine` for its IDs.
- `SceneQuality` properties like `lodBias`, `triplanar`, `grassRadius`, etc., can be set to `'mixed'` or `undefined`, which implies specific fallback logic in consuming code.
- `MULTIPLIER_KEYS` must only contain keys present in `SceneQuality` for the type alias `MultiplierKey` to be valid.

## Configuration
No configuration.
