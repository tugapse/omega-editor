# Quality Model (`src/editor/quality/quality-model.ts`)

This file defines the structure and available presets for scene quality settings used within the editor, including render quality levels and specific parameter multipliers.

## Look here to
- How to define or change the available rendering quality presets (Low, Medium, High, Ultra).
- What numerical settings can be applied to a scene via the `SceneQuality` interface.
- Which specific scene parameters can be controlled using the `MULTIPLIER_KEYS`.
- Where to find the translation keys used for quality preset labels.

## Not here
- The actual implementation logic for applying these quality settings to the rendering pipeline (references `omega-game-engine`).
- The mechanism for loading or saving scene quality configurations (not present in this file).

## How it works
### Defining Quality Presets
1. The `QUALITIES` array is defined, mapping `RenderQuality` enums (from `omega-game-engine`) to human-readable labels.
2. Labels for 'Medium', 'High', and 'Ultra' are resolved using the translation function `tr` from `scoped('editor.quality.quality_model')` which relies on `i18n/i18n.ts`.

### Defining Multipliers
1. The `MULTIPLIER_KEYS` array lists specific scene settings (e.g., 'renderScale', 'shadowDistance') that can be used as multipliers.
2. The type `MultiplierKey` is derived from this array to enforce type safety when accessing these keys.

Definitions only: no runtime flow. This file primarily exports constant data structures and interfaces that define the contract for quality settings.

## Changing it
### Adding a new Render Quality Preset
1. Add a new entry to the `QUALITIES` array, specifying a new `RenderQuality` enum value and its desired label.
2. If the label requires translation, ensure the corresponding key is added to the localization system (via `i18n/i18n.ts`).

### Adding a new Scene Quality Parameter
1. Add the new parameter name to the `SceneQuality` interface.
2. If the new parameter is intended to be used as a multiplier, add its key to the `MULTIPLIER_KEYS` array.
3. Update the `SceneValue` type if the new parameter introduces a type not covered by `number | boolean | 'mixed' | undefined`.

## Contracts & pitfalls
- The `QUALITIES` array relies on `RenderQuality` from `omega-game-engine` being correctly defined and available.
- `MULTIPLIER_KEYS` must only contain keys that correspond to actual settable properties within the `SceneQuality` interface for consistency.
- The `SceneQuality` interface defines the contract for all quality settings; any consumer relying on this interface must respect the types (`number`, `boolean`, `'mixed'`, `undefined`).

## Configuration
No configuration.
