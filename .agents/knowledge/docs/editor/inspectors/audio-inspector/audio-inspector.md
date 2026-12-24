# AudioInspector (`src/editor/inspectors/audio-inspector/audio-inspector.ts`)

This component provides the UI interface for inspecting and modifying the properties of an `AudioEmitterBehaviour` or `AudioListenerBehaviour` within the editor.

## Look here to
- How to modify an emitter's volume, pitch, or spatial properties via the inspector.
- Where to find the logic for determining if the inspected behaviour is an emitter or a listener.
- How to stop audio preview playback when the inspector component is destroyed.
- What properties of the `AudioEmitterBehaviour` can be modified using `setNumber`.

## Not here
- The definition of `AudioEmitterBehaviour` or `AudioListenerBehaviour` itself (these are types from `omega-game-engine`).
- The implementation details of audio playback control (handled by the audio preview service ([editor/audio/audio-preview.service.md](/editor/audio/audio-preview.service.md))).
- The structure of the behaviour panel ([editor/inspectors/behaviour-panel/behaviour-panel.md](/editor/inspectors/behaviour-panel/behaviour-panel.md)).
- The translation keys used for labels (managed by ([i18n/i18n.md](/i18n/i18n.md)).)

## How it works
### Initialization and Property Access
1. The component initializes by injecting `AudioPreviewService` and accessing the required `behaviour` input.
2. It determines if the input `behaviour` is an emitter or listener using `instanceof` checks, populating the `emitter` and `listener` getters.
3. The `title` getter dynamically sets the component title based on whether `emitter` or `listener` is present.

### Emitter Property Modification Flow
1. When an input event occurs targeting an emitter property (e.g., volume, pitch), the `setNumber` method reads the value from the HTML input.
2. If `this.emitter` exists and the parsed value is a finite number, the corresponding property on `this.emitter` is updated, ensuring the value is clamped to a minimum of 0.
3. Toggling boolean emitter properties (like 'loop') is handled by `toggle`, which flips the current state.
4. Setting specific properties like `bus` or `rolloff` is handled by `setBus` and `setRolloff` respectively, reading the selected value from HTML select elements.

### Listener Property Modification Flow
1. When an input event occurs targeting a listener property, the appropriate setter (`setListenerVolume`, `setOrientation`) is called.
2. These setters check for `this.listener` existence before updating the corresponding property on the listener object.

### Cleanup Flow
1. Upon component destruction (`ngOnDestroy`), the component checks if the currently playing audio preview starts with the `behaviour.uuid`.
2. If it matches, `this.preview.stop()` is called to halt playback associated with this behaviour.

## Changing it
### Modifying Emitter Numeric Inputs
1. Update the logic within `setNumber` if the clamping rule (`Math.max(0, value)`) needs to change.
2. Ensure the HTML input elements bound to this logic correctly pass the event to `setNumber`.

### Changing Listener Orientation Options
1. Update the `orientations` array definition in the component to include new `ListenerOrientation` choices.
2. Update the template to reflect the new options and ensure `setOrientation` handles the new enum values correctly.

## Contracts & pitfalls
- The `behaviour` input must be provided (`required: true`).
- `setNumber` assumes the input element's value can be parsed as a finite number before assignment.
- `ngOnDestroy` relies on `AudioPreviewService` correctly identifying playback sessions via `behaviour.uuid`.
- `otherListener` relies on the scene object structure (`this.behaviour.parent?.scene?.objects`) being present and containing active entities.

## Configuration
No configuration.
