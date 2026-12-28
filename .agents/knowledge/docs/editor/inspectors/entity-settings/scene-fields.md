# Scene Fields Settings (`editor/inspectors/entity-settings/scene-fields.ts`)

This file defines the structure and configuration fields available for editing scene properties within the editor interface.

## Look here to
- Where do I define the visual settings for the scene, like fog or color?
- How do I control the physics simulation settings for a scene?
- How can I modify the options for spatial indexing in the scene?
- What are the specific conditions under which fog or physics controls appear in the UI?

## Not here
- The definition of the physics engine itself: see [runtime/scene-physics.md](/runtime/scene-physics.md).
- The implementation details of setting fields like `color` or `number`: see [../settings/setting-fields.md](/editor/inspectors/entity-settings/setting-fields.md).

## How it works
### Defining Scene Sections
1. The `SCENE_SECTIONS` array is iterated over to present distinct configuration groups (e.g., 'title.background', 'title.picture', 'title.fog', 'title.physics', 'title.index').
2. Within each section, specific fields (e.g., `color`, `choice`, `toggle`, `number`, `vector`, `amount`) are instantiated, mapping UI controls to specific keys within the `SettingsTarget`.
3. Conditional rendering logic is applied using helper functions like `foggy` or `indexed` to show/hide fields based on the current state of the `SettingsTarget`.

### Physics Field Visibility
1. The `ownGravity` and `ownSteps` helper functions check the `SettingsTarget` for boolean flags (`physics.ownGravity`, `physics.ownSteps`).
2. The `gravity` vector field uses a conditional check (`when: (s) => ownGravity(s) && !flat()`) to render 3D gravity if `ownGravity` is true and the engine is not 2D.
3. A separate conditional check renders 2D gravity if `ownGravity` is true and the engine is 2D (`flat()`).

## Changing it
### Adding a new scene configuration section
1. Define a new entry object conforming to `SettingSection` and add it to the `SCENE_SECTIONS` array.
2. Define the fields for the new section using available field constructors (e.g., `color`, `number`).
3. Ensure the field keys map to existing or intended keys in the scene settings structure.

### Modifying physics simulation limits
1. Adjust the `minRate` and `maxRate` constants derived from `ScenePhysicsSettings.STEPS_PER_SECOND` if the acceptable range for `physics.stepsPerSecond` needs to change.
2. Update the `number('steps_per_second', ...)` field definition within the 'title.physics' section to reflect the new constraints.

## Contracts & pitfalls
- Fields relying on `when: foggy` must ensure that `sceneFog.enabled` is correctly set in the `SettingsTarget` for the dependent fields (like `fog_type`) to appear.
- The `gravity` vector field has two distinct definitions based on `flat()`; ensure that the logic correctly handles the transition between 2D and 3D modes if this file is modified.
- The `amount` fields for fog (`base_height`, `fog_distance`) rely on the `foggy` condition being met.

## Configuration
No configuration.
