# DayTarget (`editor/inspectors/day-cycle-inspector/day-target.ts`)

This class extends SettingsTarget to manage and expose day cycle properties, specifically deriving the current sky mode from the associated SunBehaviour.

## Look here to
- determine the current `SkyMode` based on the scene hierarchy when inspecting a day cycle.
- override the `apply()` method to ensure the sun updates even when the game is stopped.
- check if the sun's light is the primary light source for the current sky mode using `ownLight`.

## Not here
- The definition of `SkyTarget` or `SkyMode` itself ([../sky-inspector/sky-target.md](/editor/inspectors/sky-inspector/sky-target.md)).
- The implementation details of `SunBehaviour` or `SkyboxRenderer` from `omega-game-engine`.
- How the `SettingsTarget` base class manages its state.

## How it works
### Determining Sky Mode
1. The `mode` getter iterates through all objects in the parent scene of the provided `sun` (`this.sun.parent?.scene?.objects`).
2. For each entity, it attempts to retrieve a `SkyboxRenderer` behaviour.
3. If a `sky` behaviour is found, it creates a `SkyTarget` from it and returns its `mode`.
4. If no sky behaviour is found after checking all objects, it defaults to `'colors'`.

### Applying Changes
1. The `apply()` method overrides the base implementation to call `this.sun.update(0)`, ensuring the sun updates regardless of the game's running state.

## Changing it
### Changing the default sky mode fallback
1. Modify the return value in the `mode` getter when the loop completes without finding a sky behaviour.
2. Ensure any consuming code is aware of this default behavior.

## Contracts & pitfalls
- The `mode` getter relies on the scene hierarchy (`this.sun.parent?.scene?.objects`) being populated correctly to find the `SkyboxRenderer`.
- The `ownLight` getter logic depends on `this.mode` being correctly derived and the existence of `this.sun.sun.colorFromSky`.
- The `apply()` method forces a zero-time update on the sun; this behavior should be preserved if the inspector requires visual feedback outside of active simulation.

## Configuration
No configuration.
