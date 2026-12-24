# SkyTarget (`editor/inspectors/sky-inspector/sky-target.ts`)

This class extends SettingsTarget to manage the configuration and state synchronization of a skybox renderer within a scene, handling light and sun behavior based on the sky's mode.

## Look here to
- How do I access the `SkyboxShader` associated with the `SkyboxRenderer`?
- Where is the logic to find the active `SunBehaviour` in the scene?
- How is the `SkyMode` ('atmosphere', 'colors', 'picture') determined from the sky's material?
- How is the sky's state updated, specifically calling `sun?.update(0)`?

## Not here
- The definition of `SkyboxRenderer`, `SkyboxShader`, or `SunBehaviour` from `omega-game-engine`.
- The implementation details of `SettingsTarget` or its `apply()` method.

## How it works
### Initializing SkyTarget
1. An instance of `SkyTarget` is created, requiring a `SkyboxRenderer` instance.
2. The `SettingsTarget` base class is initialized using a function that returns the `sky.shader` cast as `SkyboxShader`.

### Determining Sky Mode
1. The `mode` getter checks the sky's material: if `material.atmosphere` is truthy, it returns `'atmosphere'`; if `material.panorama` is truthy, it returns `'picture'`; otherwise, it defaults to `'colors'`.

### Applying Sky Updates
1. The `apply()` method is overridden to ensure that if a `sun` behaviour is found, `this.sun?.update(0)` is called, synchronizing the sun's position with the sky state.

## Changing it
### Modifying Sky Mode Logic
1. Change the logic within the `mode` getter to check for different material properties instead of `material.atmosphere` or `material.panorama`.
2. Ensure the return values (`'atmosphere'`, `'colors'`, `'picture'`) are consistent with how other systems consume this mode.

## Contracts & pitfalls
- The `sky` property must be an instance of `SkyboxRenderer` for the class to function correctly.
- The `sun` getter relies on iterating through `this.sky.parent?.scene?.objects` and checking for an active `SunBehaviour`. If the scene structure changes, this iteration may fail or return incorrect results.
- The `light` getter assumes that any active `DirectionalLight` found in `this.sky.parent?.scene?.lights` is the relevant light for the sky.
- The `apply()` method assumes that calling `this.sun?.update(0)` is the correct synchronization mechanism for the sun's position.

## Configuration
No configuration.
