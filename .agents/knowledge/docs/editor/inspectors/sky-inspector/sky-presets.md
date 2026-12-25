# SkyPresets (`src/editor/inspectors/sky-inspector/sky-presets.ts`)

This file defines predefined atmospheric settings (presets) for the sky and provides logic to apply these presets to a `SkyTarget` object.

## Look here to
- How do I apply a specific atmospheric preset to a `SkyTarget`?
- Where are the predefined sky options like 'option.storm' or 'option.night' defined?
- How is the sun's light positioned when using a preset that doesn't rely on a day cycle?
- What values control the visual appearance of clouds, turbidity, and brightness?

## Not here
- The definition of `SkyTarget` or its constituent parts like `target.sky` or `target.shader` ([editor/inspectors/sky-inspector/sky-target.md](/editor/inspectors/sky-inspector/sky-target.md)).
- The implementation details of `omega-game-engine` types like `Color`, `SunPath`, or `Vector3`.

## How it works
### Applying a Sky Preset
1. Call `SkyPresets.use(target, preset)` with a `SkyTarget` and a `SkyPreset`.
2. Set `material.atmosphere` to `true` on `target.sky.material`.
3. Set `material.turbidity.value` and `material.skyBrightness.value` using values from `preset`.
4. Update cloud properties on `target.shader.clouds` using `preset.clouds`, `preset.weather`, `preset.thickness`, and `preset.cirrus`.
5. Check if `target.sun` exists:
    - If `target.sun` exists, set `target.sun.dayCycleSettings.timeOfDay.value` to `preset.hour` and enable sun/moon/stars in the shader. Then call `target.apply()`.
    - If `target.sun` does not exist, call `SkyPresets.placeLights(target, preset)` to manually position lights.

### Placing Lights Manually
1. Call `SkyPresets.placeLights(target, preset)` when `target.sun` is missing.
2. Calculate sun and moon positions using `SunPath.sun(hour, NOON)` and `SunPath.moon(hour, NOON, 0)` based on `preset.hour`.
3. Determine if the scene is night based on the sun's height (`up < 0.2`).
4. Set `shader.moon.useMoon` and `shader.stars.useStars` based on the night condition.
5. Set the moon's direction using the calculated moon coordinates.
6. If a light exists, calculate the direction vector (`towards`) based on the sun's position and light properties.
7. Position the light using `light.transform.lookAt()` based on the calculated `towards` vector and light inversion setting.
8. Set the light's color using the color returned by `shader.placeSun(towards)` scaled by `preset.light`.

## Changing it
### Modifying a Preset Value
1. Locate the `SKY_PRESETS` constant array in `src/editor/inspectors/sky-inspector/sky-presets.ts`.
2. Update the specific numeric values (e.g., `turbidity`, `clouds`, `light`) for the desired preset object.

### Adding a New Preset
1. Define a new object adhering to the `SkyPreset` interface.
2. Add this new object to the `SKY_PRESETS` array in `src/editor/inspectors/sky-inspector/sky-presets.ts`.

## Contracts & pitfalls
- `SkyPresets.use` assumes that if `target.sun` exists, the day cycle time (`preset.hour`) is the primary driver for lighting setup.
- `SkyPresets.placeLights` relies on `NOON` (0.725) being the correct constant for calculating sun/moon positions when no day cycle is active.
- The light positioning logic in `placeLights` assumes `light.transform` and `light.invertLightDirection` are correctly configured on the `target`.

## Configuration
No configuration.
