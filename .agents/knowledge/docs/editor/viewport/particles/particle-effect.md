# ParticleEffect (`editor/viewport/particles/particle-effect.ts`)

This file provides a static utility to retrieve all `ParticleSystemBehaviour` instances associated with a given `SceneEntity` and its ancestors in the scene hierarchy.

## Look here to
- How do I find all particle effects attached to a specific entity and its parents?
- What is the correct way to iterate through all particle system behaviours in a scene branch?
- How can I ensure I am getting the highest entity that possesses a particle system behaviour?

## Not here
- The definition or implementation details of `ParticleSystemBehaviour` itself (see `omega-game-engine`).
- The structure of `SceneEntity` or its `transform` (see `omega-game-engine`).

## How it works
### Finding all particle effects
1. Check if the input `entity` has a `ParticleSystemBehaviour` attached; if not, return an empty array.
2. Traverse up the entity hierarchy starting from `entity.transform.parent?.parentEntity` to find the highest ancestor (`top`) that possesses a `ParticleSystemBehaviour`.
3. Return an array containing the `top` entity, followed by all its descendants, flattened to include all `ParticleSystemBehaviour` instances found on those entities.

## Changing it
### Modifying ancestor search logic
1. Change the loop condition in `ParticleEffect.of` to alter how the hierarchy is traversed (e.g., changing `e = e.transform.parent?.parentEntity`).
2. Update any calling code that relies on the specific ancestor search pattern.

## Contracts & pitfalls
- The function assumes that `SceneEntity` and its `transform` structure (specifically `parent` and `parentEntity`) are correctly populated by the engine.
- The return value includes the `top` entity itself, which is the highest entity found with the behaviour.

## Configuration
No configuration.
