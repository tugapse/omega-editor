# Scene Fields Settings (`editor/inspectors/entity-settings/scene-fields.ts`)

This file defines the structure and configuration fields available for editing scene properties, including background color, fog settings, physics simulation parameters, and spatial indexing modes.

## Look here to
- How do I modify the options for `sceneFog.fogType` based on whether fog is enabled?
- Where is the configuration for `physics.stepsPerSecond` and `physics.maxStepsPerFrame` defined?
- How can I change the default behavior for spatial indexing modes in the scene inspector?
- What are the constraints on the `fog_color` density and height falloff values?

## Not here
- The definition of `FogType`, `ScenePhysicsSettings`, or `SpatialIndexMode` themselves ([omega-game-engine]).
- The runtime implementation of physics calculations ([runtime/scene-physics.md]).
- The definitions for generic setting fields like `color` or `toggle` ([../settings/setting-fields]).

## How it works
### Defining Scene Sections
1. The `SCENE_SECTIONS` array is initialized, containing three primary sections: 'title.background', 'title.fog', and 'title.physics'.
2. For 'title.fog', fields are conditionally rendered based on the `foggy` predicate, which checks if `scene.get('sceneFog.enabled')` is true.
3. For 'title.physics', fields like `gravity` are conditionally rendered based on `ownGravity` and the `flat()` check (which determines if `ScenePhysics.dimension` is '2d').
4. For 'title.index', the `update_interval` field is only visible if the `indexed` predicate is true, which checks if `scene.get('spatialIndex.mode')` is not `SpatialIndexMode.None`.

## Changing it
### Modifying Fog Options
1. Adjust the `when` predicate for the `choice('fog_type', ...)` field in `SCENE_SECTIONS` to change when fog type selection is visible.
2. If changing visibility logic, ensure the `foggy` helper function correctly reads the state from `SettingsTarget`.

### Adjusting Physics Step Limits
1. Modify the `minRate` and `maxRate` constants derived from `ScenePhysicsSettings.STEPS_PER_SECOND` to change the range for `physics.stepsPerSecond`.
2. Ensure the `when: ownSteps` condition is correct if you are changing which physics settings are exposed.

## Contracts & pitfalls
- The `when` predicates (e.g., `foggy`, `indexed`, `flat()`) rely on the current state read from the `SettingsTarget` object; changes to how these states are set elsewhere will affect visibility here.
- The `gravity` vector field has two definitions, one for 3D and one for 2D; ensure the `flat()` check correctly reflects the expected dimension in `ScenePhysics.dimension`.
- The `amount` fields for fog distance and base height expect values in meters ('m').

## Configuration
No configuration.
