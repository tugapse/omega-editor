# RendererTarget (`editor/inspectors/renderer-inspector/renderer-target.ts`)

This class extends `BehaviourTarget` to manage settings for a `MeshRendererBehaviour`, specifically triggering shader recompilation when shader URI settings change.

## Look here to
- How to trigger a shader recompile when changing the fragment or vertex URI?
- Where is the logic to handle setting values for a `MeshRendererBehaviour`?
- How is the `MeshRendererBehaviour` instance accessed within this target?

## Not here
- The definition of `MeshRendererBehaviour`: defined in `omega-game-engine`.
- The base class implementation of `BehaviourTarget`: defined in `../settings/behaviour-target`.

## How it works
### Setting a property value
1. `RendererTarget.set(at, value)` is called.
2. `super.set(at, value)` is executed to handle base setting logic.
3. If `at` is `'shader.fragUri'` or `'shader.vertexUri'`, then `this.behaviour.shader?.recompile()` is called, triggering a shader recompile.

## Changing it
### Modifying shader recompilation trigger
1. Change the condition in `RendererTarget.set` to include new URI properties if they should trigger recompilation.
2. Ensure the target property name (`at`) matches the new URI property exactly.

## Contracts & pitfalls
- Setting `'shader.fragUri'` or `'shader.vertexUri'` must result in `this.behaviour.shader?.recompile()` being called.
- The `this.behaviour` property must hold a valid `MeshRendererBehaviour` instance for the recompilation call to succeed.

## Configuration
No configuration.
