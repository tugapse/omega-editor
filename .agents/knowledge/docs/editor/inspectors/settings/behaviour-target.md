# BehaviourTarget (`editor/inspectors/settings/behaviour-target.ts`)

This class wraps an `EntityBehaviour` to expose its settings within an editor inspector context, providing specific logic for editor-time behavior control.

## Look here to
- How to control if a non-Animator entity updates while the scene is being edited.
- How to trigger the immediate playback of a default clip when setting the 'defaultClip' for an Animator.
- Where to implement custom settings logic for a specific `EntityBehaviour` type within the inspector.

## Not here
- The definition of `EntityBehaviour` or `Animator` itself (see `omega-game-engine`).
- The core logic for setting values in a generic settings target (see `editor/inspectors/settings/settings-target.ts`).

## How it works
### Setting 'playInEditor' for non-Animator entities
1. The `set` method is called with the key 'playInEditor' and a boolean value.
2. If the behaviour has a parent and is not an `Animator`, the parent's `updateInEditor` property is set to the provided boolean value.

### Setting 'defaultClip' for Animators
1. The `set` method is called with the key 'defaultClip' and a value.
2. If the behaviour is an `Animator`, `AnimatorPreview.playDefault` is called immediately to show the default clip.

## Changing it
### Modifying editor update behavior for specific behaviours
1. Modify the condition inside `set` to check for different types of `EntityBehaviour` instead of just excluding `Animator`.
2. Update the logic to set a different property on the parent entity if the behaviour type changes.

### Altering default clip playback timing
1. Change the condition in `set` to only trigger `AnimatorPreview.playDefault` under different circumstances (e.g., only on scene load, not on setting change).
2. If the trigger needs to be asynchronous, move the call to `AnimatorPreview.playDefault` to an asynchronous handler.

## Contracts & pitfalls
- The `set` method relies on the existence of `this.behaviour.parent` to modify editor update flags.
- Setting 'playInEditor' only affects non-`Animator` behaviours; `Animator` instances are exempt from this specific side effect.
- Setting 'defaultClip' relies on `AnimatorPreview.playDefault` being available and functional for immediate preview.

## Configuration
No configuration.
