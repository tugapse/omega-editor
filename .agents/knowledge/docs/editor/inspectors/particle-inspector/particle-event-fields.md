# Particle Event Fields (`src/editor/inspectors/particle-inspector/particle-event-fields.ts`)

This file defines the structured configuration sections (`COLLISION_SECTIONS` and `TRAIL_SECTIONS`) used to inspect and modify particle system properties related to collision and visual trails.

## Look here to
- Modify the available collision ground types for a particle system.
- Change the conditions under which collision-specific fields (like `floor_height`) appear.
- Adjust the parameters controlling particle trail visualization, such as `trail_life` or `trail_colors`.
- Implement logic to conditionally show collision fields based on the `collision.enabled` setting.

## Not here
- The definition of `ParticleGround` enum values: referenced from `omega-game-engine`.
- The implementation details of setting field types like `toggle` or `number`: provided by `../settings/setting-fields`.
- The logic for reading or applying these settings: handled by the `SettingsTarget`.

## How it works
### Defining Collision Settings
1. The `COLLISION_SECTIONS` array is constructed, containing one main section.
2. Inside this section, `toggle('collision', 'collision.enabled', ...)` determines if collision settings are active via the `hits` helper function.
3. The `choice('ground', ...)` field uses the `hits` function to conditionally display options based on collision being enabled.
4. Fields like `amount('floor_height', ...)` use the `on(ParticleGround.Floor)` helper to restrict visibility only when the ground is set to `ParticleGround.Floor`.

### Defining Trail Settings
1. The `TRAIL_SECTIONS` array is constructed, containing one main section.
2. The `toggle('trails', 'trails.enabled', ...)` determines if trail settings are active via the `trailed` helper function.
3. Subsequent fields within the section use the `trailed` helper function in their `when` clause to ensure they only appear when trails are enabled.

## Changing it
### Modifying Collision Ground Options
1. Update the `ParticleGround` enum in `omega-game-engine` if a new ground type is needed.
2. Add the new ground type to the array within `choice('ground', 'collision.ground', ...)` in `COLLISION_SECTIONS`.
3. Update any conditional logic (e.g., in `on()` helpers) if the new ground type requires unique field visibility.

### Adding a New Trail Parameter
1. Define the new setting field using the appropriate constructor (e.g., `number`, `amount`) and its target path (e.g., `'trails.new_param'`).
2. Insert the new field into the `fields` array of the section in `TRAIL_SECTIONS`.
3. Ensure the field's `when` clause correctly references the `trailed` helper if it should only appear when trails are enabled.

## Contracts & pitfalls
- Fields within `COLLISION_SECTIONS` are conditionally rendered based on the state of `collision.enabled` and `collision.ground`.
- Fields like `amount('floor_height', ...)` are strictly dependent on the `when: on(ParticleGround.Floor)` condition being met.
- The `choice` field for `ground` relies on the `ParticleGround` enum values being correctly mapped to string labels.

## Configuration
No configuration.
