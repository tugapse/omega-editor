# SkyInspector (`editor/inspectors/sky-inspector/sky-inspector.ts`)

This component manages the visual properties of a skybox renderer, controlling aspects like color, atmosphere, and panorama imagery via an inspector interface.

## Look here to
- How do I change which settings fields are displayed for the `skyFields` property?
- Where should I modify the logic for switching between 'atmosphere', 'colors', and 'picture' modes?
- How is the initial state of the skybox panorama (`_picture`) determined when the `sky` input is set?
- What conditions determine if the sun setting should be hidden in the inspector?

## Not here
- The definition of the skybox renderer itself: `omega-game-engine`'s `SkyboxRenderer`.
- The structure of the settings fields: `SettingFields` from `../settings/setting-fields`.
- The implementation of the behavior panel: `BehaviourPanel` from `@editor/inspectors/behaviour-panel/behaviour-panel`.

## How it works
### Initializing Sky Target
1. The `sky` input (`SkyboxRenderer`) is received.
2. `this.target` is initialized using `new SkyTarget(sky)`.
3. `this._waitsForPicture` is reset to `false`.
4. `this._picture` is set to `sky.material.panorama`.

### Setting Sky Mode
1. `setMode(event)` is called when the mode selector changes.
2. The new `mode` is extracted from the event target.
3. `this._picture` is updated using the current material panorama or the stored `this._picture`.
4. `material.atmosphere` and `material.panorama` are set based on whether the new `mode` is 'atmosphere' or 'picture'.
5. `this._waitsForPicture` is set to `true` if the mode is 'picture'.
6. `this.target.apply()` is called to apply changes to the skybox.

### Setting Picture URI
1. `setPicture(uri)` is called to update the panorama.
2. `this._picture` is set to `uri`.
3. `this.sky.material.panorama` is set to `uri`.
4. `this._waitsForPicture` is set to `true`.

## Changing it
### Changing the available sky modes
1. Modify the `this.modes` array within `SkyInspector` to include new `SkyMode` options.
2. Update the logic in `setMode(event)` to handle the new mode's specific material property adjustments.
3. Ensure `SKY_SECTIONS` and `SKY_FIELDS` (in `./sky-fields`) are updated if the new mode introduces new settings.

### Modifying which settings are visible
1. Adjust the `SKY_FIELDS` array in `./sky-fields` to change the default fields available for a given mode.
2. Modify the condition in `skyFields` getter to alter the filtering logic, specifically concerning `material.horizonColor` or `this.target.sun`.

## Contracts & pitfalls
- The `sky` input must be provided (`required: true`).
- The `mode` getter relies on `this._waitsForPicture` being correctly set by `setPicture` or `setMode`.
- The `skyFields` getter filters out `material.horizonColor` if `this.target.sun` is falsy, which might hide necessary controls if the sun is not yet initialized.
- `setMode` relies on the event target being an `HTMLSelectElement`.

## Configuration
No configuration.
