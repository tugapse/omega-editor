# Light Fields (`src/editor/inspectors/entity-settings/light-fields.ts`)

This file defines the structured settings sections (`LIGHT_SECTIONS`) used to configure properties specific to a `Light` entity within the editor inspector.

## Look here to
- Define new configuration fields for a light entity, such as shadow properties or cone angles.
- Determine when specific light settings (like `shadow_strength`) should be visible based on entity state.
- Find the default ranges and types for light properties like intensity, range, or attenuation coefficients.
- Understand the conditions under which a light is considered "placed" or "shadowed" within the inspector context.

## Not here
- The definition of the `Light` class itself, which comes from `omega-game-engine`.
- The implementation details of the setting field types (`color`, `number`, `amount`, `toggle`), which are imported from `../settings/setting-fields`.
- The definition of `EntityTarget` or `SettingsTarget`, which are imported from local modules.

## How it works
### Defining Light Settings
1. The `LIGHT_SECTIONS` array is constructed, containing multiple `SettingSection` objects.
2. Each section defines a set of fields using helper functions (`color`, `number`, `amount`, `toggle`).
3. Field visibility is conditionally controlled using the `when` predicate, which checks if the target is an `EntityTarget` of type `Light` (`placed`) or if the light casts shadows (`shadowed`).
4. The structure dictates which properties are available for editing when inspecting a light entity.

### Determining Visibility Conditions
1. The `placed` function checks if the provided `SettingsTarget` is an `EntityTarget` and if the entity's constructor is not `Light`. (Note: This seems to define what is *not* a light, based on the comment, but the usage implies it checks for a light context).
2. The `shadowed` function requires the target to satisfy `placed` and checks if the light has the `'castShadows'` property set to true.

## Changing it
### Adding a new light property section
1. Define a new `SettingSection` object within `LIGHT_SECTIONS`.
2. Populate the `fields` array using the appropriate field helper (e.g., `number`, `amount`).
3. Apply visibility constraints (`when: placed` or `when: shadowed`) if the field should only appear under specific light conditions.

### Modifying existing field constraints
1. Locate the relevant section in `LIGHT_SECTIONS`.
2. Adjust the `when` predicate on a field definition to change when it appears in the inspector.
3. Update the associated hint or default values if the logic or range changes.

## Contracts & pitfalls
- The `placed` and `shadowed` functions rely on the structure of the `SettingsTarget` to correctly identify the entity type and property existence.
- Visibility constraints (`when`) are evaluated against the current state of the `SettingsTarget` during inspection.
- The intensity of a light is explicitly tied to the alpha channel of its color setting (`color.a`).
- The `shadow_strength`, `shadow_depth_bias`, and `shadow_normal_bias` fields are only available when `shadowed` is true.

## Configuration
No configuration.
