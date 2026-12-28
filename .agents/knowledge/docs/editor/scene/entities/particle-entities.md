# ParticleEntities (`editor/scene/entities/particle-entities.ts`)

This file provides static methods for creating and manipulating particle system entities within the scene editor, handling nested particle effects.

## Look here to
- How do I create a new particle system entity from a preset?
- Where is the logic to determine if a particle system should be lifted from the sky?
- How are nested particle effects structured and attached to a parent entity?
- What is the role of `ParticlePresets.apply` when creating a particle system?

## Not here
- The definition of `SceneEntity` or `ParticleSystemBehaviour` is in `omega-game-engine`.
- The translation function `tr` is provided by `i18n/i18n.ts`.
- The structure of presets is defined in `./particle-presets.ts`.

## How it works
### Creating a Particle Entity
1. Call `ParticleEntities.create` with a `WebGL2RenderingContext`, a name, a `SubPreset` (which must contain `others`), and a `flat` boolean.
2. A `SceneEntity` is instantiated, and a `ParticleSystemBehaviour` is created using the provided `gl`.
3. `ParticlePresets.apply` is called to configure the `system` with the provided `preset`.
4. The `system` is added as a behaviour to the `entity`.
5. The code iterates over `preset.others` (if present). For each part, it recursively calls `ParticleEntities.create` to build a child entity.
6. The child entity's transform is set to be a child of the main `entity`'s transform.
7. A sub-emitter configuration is pushed to `system.subEmitters`, using `ParticleDefaults.subEmitter` and wrapping count/speed/color using `ParticleValues.constant` where necessary.
8. The fully constructed `entity` is returned.

### Determining Sky Lift
1. Call `ParticleEntities.lift` with a `ParticleSystemBehaviour` instance.
2. It accesses the `shape` and `start` properties of the system.
3. If `shape.width` is greater than or equal to 20 AND `start.speed.value` is less than 0, the function returns the constant `SKY` (8); otherwise, it returns 0.

## Changing it
### Modifying how nested particles are created
1. Modify the loop within `ParticleEntities.create` to change how child entities are instantiated or configured.
2. Ensure the recursive call to `ParticleEntities.create` correctly passes the necessary context (`gl`, `tr(...)`, `part`, `flat`).
3. If the structure of `preset.others` changes, update the iteration logic here.

### Changing the sky lift threshold
1. Modify the constant `SKY` at the top of the file to change the default lift distance.
2. If the condition for lifting needs to change, update the logic inside `ParticleEntities.lift`.
3. If the condition relies on properties not present in `ParticleSystemBehaviour`, update the type definitions in `omega-game-engine`.

## Contracts & pitfalls
- The `preset` passed to `create` must contain an optional `others` array if nested particles are expected.
- `ParticleEntities.create` relies on `tr` from `i18n/i18n.ts` to generate names for nested entities; ensure the translation scope is correct.
- The `ParticleEntities.lift` function assumes `system.shape` and `system.start` exist and have the expected `width` and `speed.value` properties.
- The `flat` boolean controls how presets are applied and must be consistent across recursive calls if flattening behavior is intended.

## Configuration
No configuration.
