# VolumeEntities (`editor/scene/entities/volume-entities.ts`)

This file provides a factory method to create `SceneEntity` instances that function as post-process volumes within the scene.

## Look here to
- How to create a new volume entity for a specific area in the scene.
- What the default size of a non-global volume entity is.
- How to configure a volume to affect the entire scene versus just specific cameras.

## Not here
- The definition of `PostProcessVolume` or `SceneEntity` itself (see `omega-game-engine`).
- Logic for applying effects other than 'bloom' or 'vignette' to a volume.

## How it works
### Creating a Volume Entity
1. Call `VolumeEntities.create(name, isGlobal)` to generate a `SceneEntity`.
2. A `PostProcessVolume` instance is created and its `isGlobal` property is set based on the input.
3. The volume's `priority` is set to 0 if `isGlobal` is true, otherwise it is set to 1.
4. The volume is configured with 'bloom' and 'vignette' effects.
5. The volume is added as a behaviour to the `SceneEntity`.
6. If `isGlobal` is false, the entity's local scale is set using the constant `SIZE` ([10, 5, 10]).
7. The configured `SceneEntity` is returned.

## Changing it
### Adjusting the default volume size
1. Modify the constant `SIZE` at the top of the file to change the default dimensions for non-global volumes.
2. Ensure any code consuming the default size respects this change.

## Contracts & pitfalls
- Non-global volumes are scaled by `SIZE` ([10, 5, 10]) upon creation.
- Global volumes are assigned a `priority` of 0, while non-global volumes are assigned a `priority` of 1.
- The volume is hardcoded to include 'bloom' and 'vignette' effects upon creation.

## Configuration
No configuration.
