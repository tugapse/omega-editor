# PhysicsSettings (`src/runtime/physics-settings.ts`)

This file defines the structure and logic for reading, validating, and converting physics simulation parameters into engine-specific options.

## Look here to
- How to set the default gravity vector for the physics simulation.
- Where to find the acceptable range for `stepsPerSecond` in the physics engine.
- How to transform `PhysicsSettings` into `PhysicsWorldOptions` for the engine.
- What the default values are for `maxStepsPerFrame` if no configuration is provided.

## Not here
- The definition of `PhysicsWorldOptions` itself, which comes from `omega-game-engine`.
- The implementation details of `SettingValues.record` or `SettingValues.triple`.

## How it works
### Reading Physics Settings
1. Call `PhysicsSettingsData.read(data)` to process input data.
2. `SettingValues.record(data)` extracts raw values from the input `data`.
3. `PhysicsSettingsData.defaults()` provides the baseline settings.
4. `SettingValues.triple` and `SettingValues.number` are used to validate and coerce `gravity`, `stepsPerSecond`, and `maxStepsPerFrame` against `PHYSICS_LIMITS` and the defaults.
5. The resulting `PhysicsSettings` object is returned.

### Generating World Options
1. Call `PhysicsSettingsData.worldOptions(settings)` with the validated `PhysicsSettings`.
2. The function constructs a `PhysicsWorldOptions` object by spreading `settings.gravity`, calculating `fixedTimeStep` as `1 / settings.stepsPerSecond`, and setting `maxSubSteps` to `settings.maxStepsPerFrame`.

## Changing it
### Adjusting Default Gravity
1. Modify the return value within `PhysicsSettingsData.defaults()` to change the default `gravity` triple.
2. Ensure the new triple remains within the bounds defined in `PHYSICS_LIMITS.gravity`.

### Changing Step Rate Limits
1. Update the array values within `PHYSICS_LIMITS` for `stepsPerSecond` or `maxStepsPerFrame` to enforce new constraints.
2. If the limits change, verify that `PhysicsSettingsData.read` correctly handles the new boundaries.

## Contracts & pitfalls
- `gravity` must be a `Triple` structure, where the Z component is ignored by 2D physics.
- `stepsPerSecond` and `maxStepsPerFrame` are rounded to the nearest integer during reading.
- The `PhysicsSettingsData.worldOptions` method relies on `settings.stepsPerSecond` being non-zero to avoid division by zero when calculating `fixedTimeStep`.

## Configuration
No configuration.
