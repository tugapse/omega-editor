# EngineBehaviours (`src/editor/inspectors/engine-behaviour-inspector/engine-behaviours.ts`)

This file defines the structure for engine behaviours and provides a utility to map an existing `EntityBehaviour` instance to its corresponding definition within the engine's known behaviours.

## Look here to
- determine if a given `EntityBehaviour` instance corresponds to a known engine behaviour type.
- find the specific setting sections for `RotateBehaviour` or `CameraFlyBehaviour`.
- understand the structure required for defining a new engine behaviour type.

## Not here
- The definition or implementation of `Animator`, `CameraFlyBehaviour`, or `RotateBehaviour` themselves (these are imported from `omega-game-engine`).
- The specific field definitions for animator, fly, or rotate behaviours (these are imported from `./animator-fields`, `./fly-fields`, and `./rotate-fields`).

## How it works
### Identifying a known engine behaviour
1. The `EngineBehaviours.of(behaviour: EntityBehaviour)` method iterates over the static array `KINDS`.
2. It checks if the `constructor` of the input `behaviour` matches the `type` property of any entry in `KINDS`.
3. If a match is found, the corresponding `EngineBehaviour` definition is returned; otherwise, `undefined` is returned.

## Changing it
### Adding a new engine behaviour type
1. Define a new behaviour class that extends `EntityBehaviour` (or similar).
2. Create a corresponding settings field definition file (e.g., `new-fields.ts`).
3. Add a new object to the `KINDS` array, specifying the new behaviour's `type`, a `title`, and a function that returns the new settings sections (e.g., `() => NEW_SECTIONS`).
4. Update `EngineBehaviours.of` if necessary to handle the new type correctly.

## Contracts & pitfalls
- The `KINDS` array must contain the exact constructors (`type`) of the engine behaviours it intends to identify.
- The `sections` function provided in `KINDS` must correctly accept the `EntityBehaviour` instance (or cast it, as seen with `Animator`) to generate the correct `SettingSection[]`.
- `EngineBehaviours.of` relies on strict constructor matching (`behaviour.constructor === k.type`).

## Configuration
No configuration.
