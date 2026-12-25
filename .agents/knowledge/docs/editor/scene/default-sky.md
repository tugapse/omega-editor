# DefaultSky (`editor/scene/default-sky.ts`)

This file defines the default sky entity structure used in new scenes, configuring rendering behaviors like sun, moon, stars, and clouds.

## Look here to
- How to configure the default sky entity for a new scene?
- What properties are set on the `SkyboxMaterial` for the default sky?
- Where is the default `SkyboxRenderer` behavior configured for a scene entity?

## Not here
- The definition of `JsonSerializedData` or `SceneEntity`.
- The implementation details of `SkyboxMaterial` or `SkyboxShader`.

## How it works
### Creating the default sky entity
1. Call `DefaultSky.entity(name)` to generate the scene entity data for a given name.
2. A `SkyboxMaterial` is instantiated, and its `atmosphere` property is set to `true`.
3. A configuration object (`sky`) is created, enabling `useSun`, `useMoon`, `useStars`, and `volumetric` clouds.
4. The final `JsonSerializedData` is constructed by merging the base `SceneEntity` instance with a `behaviours` array, which includes the `SkyboxRenderer` configured with the material and sky settings.

## Changing it
### Modifying default sky appearance
1. Modify the `air.atmosphere` setting within `DefaultSky.entity` to change atmospheric rendering behavior.
2. Adjust the properties within the `sky` object (e.g., changing `useSun: true` to `useSun: false`) to toggle specific celestial features in the default scene.
3. If a different renderer or shader is required, modify the `behaviours` array construction in `DefaultSky.entity`, ensuring the new class names are valid within the engine context.

## Contracts & pitfalls
- The `DefaultSky.entity` method expects a `name` string to initialize the base `SceneEntity`.
- The structure of the returned `JsonSerializedData` must conform to what the scene loading system expects for entities containing `SkyboxRenderer`.

## Configuration
No configuration.
