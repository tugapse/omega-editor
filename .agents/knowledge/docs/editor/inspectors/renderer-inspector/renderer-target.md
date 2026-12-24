# RendererTarget (`editor/inspectors/renderer-inspector/renderer-target.ts`)

This class extends `BehaviourTarget` to manage settings specifically for a renderer, triggering shader recompilation when fragment or vertex shader URIs are modified.

## Look here to
- How to trigger a shader recompile when changing shader URIs?
- Where is the logic for updating renderer settings stored?
- How does `RendererTarget` interact with `MeshRendererBehaviour`?

## Not here
- The definition of `BehaviourTarget` itself ([../settings/behaviour-target.md](/editor/inspectors/settings/behaviour-target.md)).
- The implementation details of `MeshRendererBehaviour` (from `omega-game-engine`).

## How it works
### Setting Renderer Properties
1. The `set` method is called on the instance.
2. `super.set(at, value)` updates the base behaviour target settings.
3. If the setting key `at` is `'shader.fragUri'` or `'shader.vertexUri'`, the associated `this.behaviour.shader` object calls `recompile()`.

## Changing it
### Modifying Shader Recompile Triggers
1. Change the condition inside `set` to include new shader URI keys if recompilation should occur for them.
2. Ensure the corresponding URI is correctly exposed in the inspector interface.

## Contracts & pitfalls
- The `set` method relies on `this.behaviour.shader` existing and having a `recompile()` method when shader URIs are set.
- Changing the logic in `set` must correctly handle the `at` string comparison for shader URI triggers.

## Configuration
No configuration.
