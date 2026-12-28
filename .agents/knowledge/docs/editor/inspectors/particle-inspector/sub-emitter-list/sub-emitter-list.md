# SubEmitterList (`src/editor/inspectors/particle-inspector/sub-emitter-list/sub-emitter-list.ts`)

This component displays and manages the list of `ParticleSubEmitter` instances associated with a given `ParticleSystemBehaviour`.

## Look here to
- How to add a new `ParticleSubEmitter` to the list when an entity name is available.
- Where to update the entity name or specific properties (like 'when' or 'color') of an existing `ParticleSubEmitter`.
- How to remove a specific `ParticleSubEmitter` from the list.
- How to trigger a scene update after modifying the sub-emitter list.

## Not here
- The definition of `ParticleSubEmitter` or `ParticleSystemBehaviour`: these are part of `omega-game-engine`.
- The logic for creating a new sub-emitter instance: handled by `SubEffectService.make`.
- The list of available entity names: retrieved via `SubEffectService.names`.

## How it works
### Adding a new sub-emitter
1. `add()` is called.
2. It checks `this.rows` against all available entity names (`this.names`) to find an unused entity (`free`).
3. If an unused entity (`free`) is found, a new `ParticleDefaults.subEmitter(free)` is created and pushed to `this.rows`. `this.editor.sceneEdited.emit()` is called.
4. If no unused entity is found, `this.make(row)` is called, which delegates creation to `this.effects.make(this.system(), row)`.

### Setting a sub-emitter entity name
1. `setEntity(row, name)` is called.
2. If `name` is not the placeholder `NEW`, `row.entity` is set to `name`, and `this.editor.sceneEdited.emit()` is called.
3. If `name` is `NEW`, `this.make(row)` is called.

### Modifying sub-emitter properties
1. `set<K extends 'when' | 'color'>(row, key, value)` updates a specific property (`when` or `color`) on the `row` and emits `this.editor.sceneEdited.emit()`.
2. `setCount(row, count)` updates the `count` property on the `row` and emits `this.editor.sceneEdited.emit()`.

## Changing it
### Changing the default list of moments
1. Modify the `protected readonly moments` array in `SubEmitterList`.
2. Update the corresponding labels in the template (`sub-emitter-list.html`) to reflect the new moment options.

### Changing the entity name placeholder
1. Change the value of the `NEW` constant in `SubEmitterList`.
2. Update any logic that checks for this placeholder, such as in `setEntity`.

## Contracts & pitfalls
- The component relies on `this.system()` providing a valid `ParticleSystemBehaviour` via the `system` input.
- Modifying any property on a `ParticleSubEmitter` row (via `setEntity`, `set`, or `setCount`) triggers `this.editor.sceneEdited.emit()`, which is the expected mechanism for notifying the editor of changes.
- The `add()` method prioritizes finding an unused entity name from `SubEffectService.names()` before attempting to create a new sub-emitter via `SubEffectService.make()`.

## Configuration
No configuration.
