# BurstList (`src/editor/inspectors/particle-inspector/burst-list/burst-list.ts`)

This component is responsible for rendering and managing the list of particle bursts associated with a particle system within the editor interface.

## Look here to
- How do I add a new particle burst entry to the list?
- How is the particle burst count updated when the user changes the value in the UI?
- Where do I find the logic to remove a specific particle burst from the list?
- What triggers a scene update after modifying a burst property (time, cycles, interval)?

## Not here
- The definition of `ParticleBurst` or `ParticleValue`: found in `omega-game-engine`.
- The core editor state management: handled by `EditorService` ([editor/core/editor.service.md](/editor/core/editor.service.md)).
- The UI component for input fields: provided by `ValueField` ([editor/shared/value-field/value-field.md](/editor/shared/value-field/value-field.md)).

## How it works
### Initializing the component
1. The `BurstList` component is initialized, injecting `EditorService` and using the localized string resource `tr`.
2. The component receives the array of bursts via the required `bursts` input.

### Adding a burst
1. Calling `protected add()` pushes a new default `ParticleBurst` object onto the `bursts()` array.
2. `this.editor.sceneEdited.emit()` is called to notify the editor of the change.

### Removing a burst
1. Calling `protected remove(index)` uses `splice` to remove the burst at the given index from `bursts()`.
2. `this.editor.sceneEdited.emit()` is called to notify the editor of the change.

### Setting burst count
1. Calling `protected setCount(burst, count)` updates the `count` property of the specified `burst` object with the provided `ParticleValue`.
2. `this.editor.sceneEdited.emit()` is called to notify the editor of the change.

### Setting burst properties (time, cycles, interval)
1. Calling `protected set(burst, key, input)` reads the value from the `HTMLInputElement`.
2. It attempts to parse the value as a finite number (`typed`).
3. If finite, it applies constraints: `cycles` must be at least 1 (and rounded), while `time` and `interval` must be at least 0.
4. The input element's value is updated to reflect the stored burst property.
5. `this.editor.sceneEdited.emit()` is called to notify the editor of the change.

## Changing it
### Modifying the default burst structure
1. Update the default object literal inside `protected add()` to reflect the new required structure for a burst.
2. Ensure any dependent logic in `omega-game-engine` is updated if the structure changes.

### Changing input validation for burst properties
1. Modify the logic inside `protected set()` to change the validation rules (e.g., changing the minimum value for `time` or how `cycles` is rounded).
2. If the change affects how the value is stored, ensure the corresponding deserialization logic elsewhere is compatible.

## Contracts & pitfalls
- The `bursts` input must always be provided (`input.required`).
- Changes to the `bursts` array or its contents must trigger `this.editor.sceneEdited.emit()` for the editor to register the update.
- When setting burst properties, the component enforces constraints: `cycles` >= 1 (rounded) and `time`/`interval` >= 0.
- The `protected set` method relies on `input.value` being a string that can be parsed into a finite number; empty strings result in `NaN`.

## Configuration
No configuration.
