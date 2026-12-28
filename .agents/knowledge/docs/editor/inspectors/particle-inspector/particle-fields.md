# Particle Fields Definitions (`src/editor/inspectors/particle-inspector/particle-fields.ts`)

This file defines the structured configuration sections (`SettingSection`) used to expose particle system parameters within the editor inspector.

## Look here to
- find the configuration fields for particle system timing and looping behavior
- determine the required settings for particle emission rate and per-meter density
- see which shape types are supported and their associated parameter dependencies (e.g., radius, angle)
- understand the structure for defining particle motion forces like gravity and drag
- check the conditions under which color or size changes over the particle's life
- identify the specific settings related to noise application in particle motion

## Not here
- The definition of `ParticleShapeType` or `ParticleSpace` (see `omega-game-engine`).
- The implementation details of the setting field types like `amount`, `choice`, or `gradient` (see `../settings/setting-fields`).
- The logic for how these settings are applied to a particle system instance (implementation logic is external to this definition file).

## How it works
### Defining Time Sections
1. The `TIME_SECTIONS` array is constructed, defining fields like `duration`, `loop`, `prewarm`, and `maxParticles`.
2. Conditional fields are applied: `prewarm` is only shown if `loop` is true (`when: loops`), and `destroyWhenFinished` is only shown if `loop` is false (`when: (p) => !loops(p)`).

### Defining Start Sections
1. The `START_SECTIONS` array is constructed, defining initial properties like `life`, `size`, and `color`.
2. Conditional fields for two-color support are added: `color2` and `opacity2` are only shown if `start.twoColors` is true (`when: (p) => !!p.get('start.twoColors')`).
3. Shape-dependent fields are added: `turn` and `spin` are conditionally added based on whether the shape is an image (`when: isImage`), while XYZ rotation/spin fields are added based on whether the shape is a model (`when: isModel`).

### Defining Emission Sections
1. The `EMISSION_SECTIONS` array is constructed, defining `emission.rate` and `emission.perMetre`.

### Defining Shape Sections
1. The `SHAPE_SECTIONS` array is constructed, starting with a `choice` field to select `shape.type`.
2. Parameter visibility is controlled by shape type: `radius` is shown for Sphere, Hemisphere, Cone, Circle; `angle` for Cone; `width`/`height` for Box; `depth` for Box unless `shape.flat` is true.
3. `surface` toggle is shown for Sphere, Hemisphere, Cone, Box, Circle.

### Defining Motion Sections
1. The `MOTION_SECTIONS` array is constructed, defining forces like `gravity` and `drag`.
2. Noise parameters (`noise_strength`, `noise_size`, `noise_speed`) are only displayed if `noise.enabled` is true (`when: windy`).

### Defining Life Sections
1. The `LIFE_SECTIONS` array is constructed, defining size and color over life.
2. `size_times` is shown only if `sizeOverLife.enabled` is true.
3. `colorOverLife.gradient` is shown only if `colorOverLife.enabled` is true.

## Changing it
### Modifying particle shape options
1. Update the `ParticleShapeType` enum within `omega-game-engine` if a new shape needs to be supported.
2. Add the new shape to the `choice` field in `SHAPE_SECTIONS`.
3. Add corresponding conditional fields (e.g., `amount` or `number`) to `SHAPE_SECTIONS` that use the new shape type in their `when` predicate.

### Adding a new motion force parameter
1. Define the new setting field (e.g., `number`, `vector`) in `MOTION_SECTIONS`.
2. If the new parameter is conditional, define the appropriate `when` predicate, potentially reusing `windy` or creating a new condition.
3. Ensure the corresponding data structure in the particle system logic (external to this file) is updated to read the new setting.

## Contracts & pitfalls
- Conditional fields rely on the `SettingsTarget` state being correctly populated when the `when` function is evaluated.
- The `shaped` helper function relies on the `shape.type` being correctly set in the `SettingsTarget` for its conditions to work.
- The `when` predicates for fields like `destroyWhenFinished` rely on the `loops` helper function correctly reading the `loop` toggle state.
- The structure of the `choice` field in `SHAPE_SECTIONS` dictates which subsequent fields become available; changing the order or structure requires careful review of all dependent fields.

## Configuration
No configuration.
