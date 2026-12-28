# ParticlePresets (`src/editor/scene/entities/particle-presets.ts`)

This file defines and exports a collection of predefined configurations (`ParticlePreset` and `SubPreset`) used to initialize `ParticleSystemBehaviour` objects with specific visual and physical characteristics.

## Look here to
- find the predefined settings for 'particles_smoke' or 'particles_fire'
- implement a new particle effect preset by extending `ParticlePreset`
- understand how to apply a preset to a `ParticleSystemBehaviour` using `ParticlePresets.apply`
- see the specific parameters used for 'particles_explosion' or 'particles_rain'

## Not here
- The definition of `ParticleSystemBehaviour` or its underlying properties (e.g., `p.shape`, `p.forces`)
- The implementation details of `omega-game-engine` types like `Color` or `LitMaterial`
- The catalog definitions for `label.<key>` used in preset descriptions

## How it works
### Applying a Preset
1. Call `ParticlePresets.apply(system, preset, flat)`.
2. `Object.assign(system, ParticleDefaults.settings())` initializes the system with default settings.
3. `preset.set(system)` applies the specific configuration defined by the chosen preset.
4. If `flat` is true, `system.shape.flat` is set to true, and `system.lit` and `system.softness` are explicitly set to false.

### Creating SubPresets
1. Define a `SubPreset` object with a `key` and a `set` function.
2. The `set` function modifies the input `ParticleSystemBehaviour` (`p`) by calling helper functions like `shape`, `forces`, or `colors` to configure properties.
3. These are registered in the `SUB_PRESETS` object.

## Changing it
### Adding a new `SubPreset`
1. Define a new entry in the `SUB_PRESETS` object, ensuring it adheres to the `SubPreset` type.
2. Implement the `set` function to configure the target `ParticleSystemBehaviour` (`p`) using helper functions like `shape` or `wind`.
3. If the new preset requires complex behavior, ensure it interacts correctly with existing helper functions.

### Adding a new `ParticlePreset`
1. Add a new object to the `PARTICLE_PRESETS` array, defining its `key`, `icon`, and `set` function.
2. Implement the `set` function to configure the `ParticleSystemBehaviour` (`p`) using the available helper functions (`burst`, `weather`, `model`, etc.).
3. If the preset needs to trigger other effects upon particle death, include the `others` property referencing a `SubPreset` from `SUB_PRESETS`.

## Contracts & pitfalls
- Presets rely on helper functions (`shape`, `forces`, `colors`, `wind`, `burst`, `weather`, `model`, `streaks`) correctly manipulating the `ParticleSystemBehaviour` structure.
- When using `model`, the `primitive` must correspond to a valid entry in `ParticleMeshes.all`.
- The `others` array in `ParticlePreset` dictates secondary effects that trigger at specific `ParticleMoment`s; ensure the referenced `SubPreset` is correctly defined.
- The `ParticlePresets.apply` method enforces specific 2D behavior (`lit = false`, `softness = 0`) when `flat` is true.

## Configuration
No configuration.
