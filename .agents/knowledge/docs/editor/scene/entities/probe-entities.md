# ProbeEntities (`editor/scene/entities/probe-entities.ts`)

This file provides a static factory method to create `SceneEntity` instances configured specifically as reflection probes within the scene.

## Look here to
- How do I create a new reflection probe entity in the scene?
- What is the default scale applied to a newly created probe entity?
- Where is the `ReflectionProbe` behavior attached to the entity?

## Not here
- Details on the `ReflectionProbe` behavior itself: defined in `omega-game-engine`.
- The definition of `SceneEntity`: defined in `omega-game-engine`.

## How it works
### Creating a Reflection Probe Entity
1. Call `ProbeEntities.create(name)` with a desired name.
2. `SceneEntity.instanciate(name)` creates a base entity.
3. `entity.addBehaviour(new ReflectionProbe())` attaches the reflection probe behavior to the entity.
4. `entity.transform.setLocalScale(...SIZE)` sets the entity's local scale using the predefined `SIZE` constant.
5. The configured `SceneEntity` is returned.

## Changing it
### Modifying the default probe size
1. Change the `SIZE` constant array in `editor/scene/entities/probe-entities.ts`.
2. This change directly affects the scale applied by `ProbeEntities.create()`.

## Contracts & pitfalls
- The `SIZE` constant `[10, 5, 10]` dictates the initial bounding box scale for all probes created via `ProbeEntities.create()`.
- The entity creation relies on `SceneEntity.instanciate` and `ReflectionProbe` being available from `omega-game-engine`.

## Configuration
No configuration.
