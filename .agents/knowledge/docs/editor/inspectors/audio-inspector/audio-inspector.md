# AudioInspector (`src/editor/inspectors/audio-inspector/audio-inspector.ts`)

This component provides a UI inspector for configuring either an `AudioEmitterBehaviour` or an `AudioListenerBehaviour` attached to an entity in the editor scene.

## Look here to
- How to change the volume or pitch settings for an `AudioEmitterBehaviour`?
- Where to find the logic for determining if this inspector is showing an emitter or a listener?
- How to remove the associated behaviour from an entity and notify the editor?
- What are the available options for `AudioBus` or `AudioRolloff` when configuring an emitter?
- How is the `otherListener` property calculated when multiple listeners exist?

## Not here
- The definition of `AudioEmitterBehaviour` or `AudioListenerBehaviour`: These are types imported from `omega-game-engine`.
- The implementation of the audio preview playback control: Handled by `AudioPreviewService` ([editor/audio/audio-preview.service.md]).
- The underlying scene object manipulation: Handled by `EditorService` ([editor/core/editor.service.md]).

## How it works
### Initializing the Inspector
1. The component receives an `AudioEmitterBehaviour` or `AudioListenerBehaviour` via the `behaviour` `@Input`.
2. It uses `inject` to acquire `EditorService`, `ConfirmationService`, and `AudioPreviewService`.
3. It determines if the input `behaviour` is an emitter or listener using the `emitter` and `listener` getters.

### Removing the Behaviour
1. The `remove()` method is called, which first triggers a confirmation dialog via `ConfirmationService` ([app/services/confirmation.service.md]).
2. If confirmed, it calls `this.behaviour.parent?.removeBehaviour(this.behaviour)`.
3. It then emits an update event on `EditorService` ([editor/core/editor.service.md]) to refresh the scene state.

### Cleanup on Destruction
1. In `ngOnDestroy()`, it checks if the `AudioPreviewService` ([editor/audio/audio-preview.service.md]) is currently playing and if the playback starts with the behaviour's `uuid`.
2. If true, it calls `this.preview.stop()` to halt playback.

## Changing it
### Modifying Emitter Numeric Properties (e.g., volume, distance)
1. Locate the `setNumber(key: EmitterNumber, event: Event)` method.
2. Update the logic to handle new `EmitterNumber` keys by adding them to the `EmitterNumber` type definition.
3. Ensure the HTML input element correctly maps to the new key and that `Math.max(0, value)` adheres to desired constraints.

### Adding a New Audio Bus Option
1. Update the `buses` readonly array in the component to include the new `AudioBus` choice.
2. Update the corresponding HTML select element to reflect the new option.
3. Ensure the `setBus(event: Event)` method correctly casts the new value to `AudioBus`.

## Contracts & pitfalls
- The `behaviour` input must be provided (`required: true`).
- The `setNumber` method assumes the input event target is an `HTMLInputElement` and that the value is a finite number.
- The `otherListener` getter relies on iterating through `this.behaviour.parent?.scene?.objects` and checking for active listeners, which might fail if the scene structure is unexpected.
- The `remove()` method relies on `this.behaviour.parent` existing to call `removeBehaviour`.

## Configuration
No configuration.
