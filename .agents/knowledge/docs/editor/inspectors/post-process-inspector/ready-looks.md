# ReadyLooks (`src/editor/inspectors/post-process-inspector/ready-looks.ts`)

This file defines predefined visual "looks" (presets) for post-processing effects and provides a utility to apply these looks to a `PostProcessVolume`.

## Look here to
- How do I apply a predefined visual preset to a `PostProcessVolume`?
- Where are the available mood effects (`bloom`, `grading`, etc.) defined?
- What are the specific parameter values for the `button.look_film` preset?
- How can I extend or modify the list of available `ReadyLook` presets?

## Not here
- The definition of `PostProcessVolume` or `PostLooks` is in `omega-game-engine`.
- The specific implementation of setting effect parameters is handled by `volume.setEffect` on the volume object.

## How it works
### Applying a ReadyLook
1. The `ReadyLooks.apply` method is called with a `PostProcessVolume` and a `ReadyLook`.
2. It retrieves the neutral effect settings using `PostLooks.effects()`.
3. It iterates over every effect name defined in `MOOD_EFFECTS`.
4. If the `ReadyLook` contains specific values for that effect (`look.effects[name]` exists), it merges the neutral settings with the look's values and calls `volume.setEffect(name, { ...neutral[name], ...values })`.
5. If the `ReadyLook` does not contain values for that effect, it explicitly disables the effect on the volume (`volume[name].enabled = false`).

## Changing it
### Adding a new visual preset
1. Define a new object conforming to the `ReadyLook` interface, providing a `label` and an `effects` map containing desired parameter overrides for `MoodEffect`s.
2. Add this new object to the `READY_LOOKS` array.

### Modifying an existing preset
1. Locate the desired object within the `READY_LOOKS` array.
2. Update the `effects` map to change the parameter values for specific `MoodEffect`s.

## Contracts & pitfalls
- The `ReadyLooks.apply` method assumes that the `PostProcessVolume` object has properties corresponding to every effect listed in `MOOD_EFFECTS` (e.g., `volume[name]`).
- When applying a look, effects not specified in the `ReadyLook` are explicitly disabled, overriding any previous state if the neutral state is not used.
- The `rgb` helper function must be used when defining color parameters within `ReadyLook` objects.

## Configuration
No configuration.
