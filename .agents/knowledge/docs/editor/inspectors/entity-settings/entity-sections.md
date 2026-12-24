# EntitySections (`src/editor/inspectors/entity-settings/entity-sections.ts`)

This file determines which specific configuration sections are available for different types of entities within the editor environment.

## Look here to
- How do I get the correct `SettingSection` array for a given `SceneEntity`?
- Which specific configuration fields are available on an entity instance?
- How do I check if an entity is a `Camera`, `Light`, or `Scene`?

## Not here
- The definition of a `SettingSection` or its constituent fields ([../settings/setting-fields.md]).
- The specific fields contained within `CAMERA_SECTIONS`, `LIGHT_SECTIONS`, or `SCENE_SECTIONS` ([./camera-fields.md], [./light-fields.md], [./scene-fields.md]).

## How it works
### Determining Entity Sections
1. Call `EntitySections.of(entity)` with a `SceneEntity`.
2. Check if `entity` is an instance of `Camera`; if true, return `CAMERA_SECTIONS`.
3. Check if `entity` is an instance of `Light`; if true, return `LIGHT_SECTIONS`.
4. Check if `entity` is an instance of `Scene`; if true, return `SCENE_SECTIONS`.
5. Otherwise, return an empty array `[]`.

### Extracting Entity Keys
1. Call `EntitySections.keys(entity)` with a `SceneEntity`.
2. Determine the relevant sections using `EntitySections.of(entity)`.
3. Flatten all fields from these sections and extract the primary property name (the part before the first dot) from each field's `at` property.
4. Return these names as a `Set<string>`.

## Changing it
### Adding support for a new entity type (e.g., 'ParticleSystem')
1. Define the new sections (e.g., `PARTICLE_SECTIONS`) in a new file (e.g., `./particle-fields.ts`).
2. Update `EntitySections.of` in this file to include a check: `if (entity instanceof ParticleSystem) return PARTICLE_SECTIONS;`.
3. Update `EntitySections.keys` if the new entity type requires its keys to be explicitly included or handled differently.

## Contracts & pitfalls
- `EntitySections.of` relies on strict `instanceof` checks against `Camera`, `Light`, and `Scene` from `omega-game-engine`.
- `EntitySections.keys` assumes that the entity's properties are structured such that the relevant key can be extracted by splitting the field's `at` property by `.` and taking the first part.
- The logic defaults to returning an empty array `[]` for any `SceneEntity` that is not explicitly handled.

## Configuration
No configuration.
