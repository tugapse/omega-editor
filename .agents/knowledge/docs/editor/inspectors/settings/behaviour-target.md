# BehaviourTarget (`editor/inspectors/settings/behaviour-target.ts`)

This class extends `SettingsTarget` to manage and apply settings specific to an `EntityBehaviour` within the editor context.

## Look here to
- How to control if an entity's behaviour updates while the scene is being edited.
- Where to trigger the immediate playback of a default clip for an `Animator` during inspection.
- How to wrap an `EntityBehaviour` instance to expose it as a configurable target in the inspector.

## Not here
- The definition of `EntityBehaviour` or `Animator` itself (defined in `omega-game-engine`).
- The core logic for setting values on the base `SettingsTarget` (handled by `super.set`).

## How it works
### Setting 'playInEditor'
1. The `set` method is called with the target attribute `at` being 'playInEditor' and a boolean `value`.
2. If the behaviour has a parent and is not an `Animator`, the parent's `updateInEditor` property is set to the provided `value`.

### Setting 'defaultClip'
1. The `set` method is called with the target attribute `at` being 'defaultClip' and a `value`.
2. If the behaviour is an instance of `Animator`, `AnimatorPreview.playDefault(this.behaviour)` is called to play the default clip immediately.

## Changing it
### Modifying editor update behavior
1. Change the condition `!(this.behaviour instanceof Animator)` in `set` if the update logic needs to apply to other behaviour types.
2. Ensure the parent entity has the `updateInEditor` property available for modification.

### Changing default clip playback
1. Modify the call to `AnimatorPreview.playDefault(this.behaviour)` if a different playback mechanism is required when setting 'defaultClip'.
2. Verify that `AnimatorPreview` is correctly imported and accessible.

## Contracts & pitfalls
- The `set` method relies on `this.behaviour.parent` existing and having an `updateInEditor` property for the 'playInEditor' logic to function.
- The immediate playback of the default clip only occurs if `this.behaviour` is an instance of `Animator` when 'defaultClip' is set.

## Configuration
No configuration.
