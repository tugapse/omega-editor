# QualityModel (`src/editor/quality/quality-model.ts`)

This file defines the structure and available presets for scene quality settings used within the editor, including rendering parameters and terrain multipliers.

## Look here to
- find the list of available rendering quality presets (Low, Medium, High, Ultra)
- determine which numerical settings can be applied as multipliers to scene properties
- understand the complete set of configurable parameters for a scene's quality (`SceneQuality`)
- check the type definitions for quality settings and multipliers

## Not here
- The implementation logic for applying these quality settings to the rendering pipeline (check the engine core).
- The translation strings used for preset labels (check [i18n/i18n.md](/i18n/i18n.md)).

## How it works
### Defining Quality Presets
1. The `QUALITIES` array is defined, listing presets by their `RenderQuality` ID and a localized `label`.
2. The `label` for Medium, High, and Ultra presets is resolved using the translation function `tr` from the scoped internationalization instance.

### Defining Multiplier Keys
1. The `MULTIPLIER_KEYS` array is defined, listing specific scene settings that can be scaled by a multiplier.
2. `MultiplierKey` and `SceneQualityKey` types are derived from this list to enforce type safety across the system.

Definitions only: no runtime flow. This file primarily exports constant arrays and interfaces that define the data structure for quality settings.

## Changing it
### Adding a new rendering quality preset
1. Add a new entry to the `QUALITIES` array, specifying the `RenderQuality` ID and providing a translation key.
2. Ensure the corresponding translation key is added to the localization files managed by [i18n/i18n.md](/i18n/i18n.md).

### Adding a new configurable multiplier
1. Append the new setting name to the `MULTIPLIER_KEYS` array.
2. Update the `MultiplierKey` type alias if necessary, though this is usually handled by the `as const` array structure.

## Contracts & pitfalls
- The `SceneQuality` interface defines the contract for all quality settings; any consuming code must adhere to these keys.
- The `lodBias`, `triplanar`, `grassRadius`, `grassDensity`, and `treeDensity` fields in `SceneQuality` can accept `number | 'mixed' | undefined`.
- `MULTIPLIER_KEYS` dictates which settings can be modified via a multiplier; settings not in this array cannot be scaled this way.

## Configuration
No configuration.
