# SpriteEntities (`src/editor/scene/entities/sprite-entities.ts`)

This file provides static factory methods for creating common 2D scene entities such as sprites, tilemaps, sprite shapes, and 2D light sources using the omega-game-engine.

## Look here to
- How to create a standard sprite entity from a texture URI.
- What parameters define the size of a sprite shape entity.
- How to initialize a 2D point light or spot light for the scene.
- Where to find the default texture used for a basic white shape sprite.

## Not here
- The definition of `SceneEntity` or its instantiation logic ([omega-game-engine]).
- The specific implementation details of `SpriteRendererBehaviour` or `TilemapBehaviour` ([omega-game-engine]).
- How the light falloff is calculated, beyond the fixed range ([omega-game-engine]).

## How it works
### Creating a basic shape sprite
1. Call `SpriteEntities.shape(gl, name, uri)` which internally calls `SpriteEntities.image(gl, name, uri, SHAPE_PIXELS_PER_UNIT)` to create a `SceneEntity` with a `SpriteRendererBehaviour`.

### Creating an image sprite
1. Call `SpriteEntities.image(gl, name, uri, pixelsPerUnit)` to create a `SceneEntity`.
2. A `SpriteRendererBehaviour` is instantiated, its `textureUri` and `pixelsPerUnit` are set, and it is added to the entity.

### Creating a tilemap entity
1. Call `SpriteEntities.tilemap(gl, name)` to create a `SceneEntity`.
2. A `TilemapBehaviour` is instantiated and added to the entity.

### Creating a sprite shape entity
1. Call `SpriteEntities.spriteShape(gl, name)` to create a `SceneEntity`.
2. A `SpriteShapeBehaviour` is instantiated and added to the entity.

### Creating a 2D point light
1. Call `SpriteEntities.pointLight2D(name)` which wraps a new `PointLight` instance using the private `light2D` helper.

### Creating a 2D spot light
1. Call `SpriteEntities.spotLight2D(name)` which wraps a new `SpotLight` instance using `light2D`.
2. The light's cone angles are explicitly set (`inner = 20`, `outer = 35`).
3. `SpriteEntities.pointDown(light)` is called to rotate the light so its forward direction is -Y.

## Changing it
### Adjusting the default light range
1. Modify the constant `LIGHT_2D_RANGE` at the top of the file.
2. This change affects all lights created via `pointLight2D` and `spotLight2D` because they use the private `light2D` helper.

### Modifying the default light color
1. Change the color values within the private `light2D` method: `light.color = new Color(1, 0.85, 0.6, 1);`.
2. This affects the color of all generated 2D lights.

### Changing the default spot light cone angles
1. Modify the lines setting `light.coneAngles.inner` and `light.coneAngles.outer` within `SpriteEntities.spotLight2D(name)`.

## Contracts & pitfalls
- The `SHAPE_PIXELS_PER_UNIT` constant (64) dictates the size assumption for the default white shape sprite.
- The private `light2D` method enforces specific light properties: `color` is fixed, `range` is fixed to `LIGHT_2D_RANGE`, and attenuation is set to zero for linear and quadratic components.
- `spotLight2D` hardcodes the rotation to point down (forward is -Y) via `SpriteEntities.pointDown(light)`.
- The `image` method requires a valid `uri` string for the texture.

## Configuration
No configuration.
