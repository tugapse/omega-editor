# WaterEntities (`editor/scene/entities/water-entities.ts`)

This file provides a static factory method to create `SceneEntity` instances specifically configured to represent water within the game scene.

## Look here to
- How to create a new water entity in the scene?
- What size is the default water entity instantiated with?
- How is the `WaterBehaviour` attached to the created entity?

## Not here
- The definition or implementation of `SceneEntity` or `WaterBehaviour` ([omega-game-engine]).
- How the `WebGL2RenderingContext` is obtained or managed.

## How it works
### Creating a Water Entity
1. Call `WaterEntities.create(gl, name)` providing a `WebGL2RenderingContext` (`gl`) and a `name`.
2. `SceneEntity.instanciate(name)` creates a base entity.
3. A new `WaterBehaviour(gl)` is instantiated and added to the entity.
4. The entity's local scale is set to `(SIZE, 1, SIZE)` where `SIZE` is 100.
5. The configured `SceneEntity` is returned.

## Changing it
### Changing the default water size
1. Modify the constant `SIZE` at the top of the file to the desired new dimension.
2. Ensure any calling code that relies on the default size is updated if the change is not intended to be global.

## Contracts & pitfalls
- The `WaterEntities.create` method requires a valid `WebGL2RenderingContext` (`gl`) to instantiate `WaterBehaviour`.
- The default scale is fixed at `(100, 1, 100)` unless `SIZE` is modified.

## Configuration
No configuration.
