# SkyInspector (`src/editor/inspectors/sky-inspector/sky-inspector.ts`)

This component manages the configuration interface for a `SkyboxRenderer`, allowing users to adjust visual properties like colors, atmosphere settings, and panorama pictures.

## Look here to
- How to change the default picture URI when setting the sky input.
- Where to modify the logic determining if the sun should be visible in the inspector.
- How to implement a new configuration section for the sky inspector.
- How the `mode` property switches between 'atmosphere', 'colors', and 'picture' views.
- Where to hook into preset application logic for the sky.

## Not here
- The definition of the sky's visual properties (e.g., `SKY_FIELDS`, `SKY_SECTIONS`): defined in `./sky-fields`.
- The implementation of the `SkyboxRenderer` itself: provided by `omega-game-engine`.
- The logic for applying settings to the sky target: handled by `this.target.apply()`.

## How it works
### Initialization and Input Binding
1. The component initializes by setting `this.target` using the provided `sky` (`SkyboxRenderer`) input, and capturing the initial panorama into `this._picture`.
2. The `sky` setter updates `this.target` and resets internal state flags (`_waitsForPicture`, `_picture`).

### Mode Switching
1. The `mode` getter determines the active view, defaulting to `this.target.mode` unless `_waitsForPicture` is true and `this.target.mode` is 'colors', in which case it returns 'picture'.
2. `setMode` is called when the mode selector changes: it updates `material.atmosphere` and `material.panorama` based on the selected `mode`, updates `_waitsForPicture`, and calls `this.target.apply()`.

### Picture Setting
1. `setPicture` updates `this._picture` and sets `this.sky.material.panorama` to the provided URI, setting `_waitsForPicture` to true.
2. `usePreset` updates `this._picture` (if not already set) and calls `SkyPresets.use(this.target, preset)` to apply preset configurations.

## Changing it
### Adding a new SkySection
1. Define the new section structure in `./sky-fields` (e.g., add to `SKY_SECTIONS`).
2. Update `SKY_FIELDS` in `./sky-fields` to include the new fields for that section.
3. If the new section requires specific visibility logic, modify `canHide` or `fieldsOf` in this file.

### Changing the default picture URI on input
1. Modify the `sky` setter in this file to change how `this._picture` is initialized when a new `SkyboxRenderer` is passed in.

## Contracts & pitfalls
- The `sky` input must be provided (`required: true`).
- The `mode` getter relies on `_waitsForPicture` being correctly set by `setPicture` or `setMode` to accurately reflect the current state.
- `setMode` relies on the HTML element being a `<select>` element to correctly cast `event.target`.
- `SkyPresets.use` is responsible for applying the preset logic to `this.target`, and this file only orchestrates the call.

## Configuration
No configuration.
