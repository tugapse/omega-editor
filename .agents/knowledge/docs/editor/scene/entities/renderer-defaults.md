# RendererDefaults (`src/editor/scene/entities/renderer-defaults.ts`)

This file provides a static utility to initialize default rendering properties for entities, specifically setting up a default material and shader for mesh renderers.

## Look here to
- How to set a default shader and material for a `MeshRendererBehaviour` entity?
- Where is the logic to check if an entity is a `MeshRendererBehaviour`?
- How to ensure a `MeshRendererBehaviour` gets a default white lit material if none is present?

## Not here
- The definition of `EntityBehaviour` or `MeshRendererBehaviour` itself.
- The implementation details of `LitMaterial` or `LitShader`.

## How it works
### Initializing MeshRenderer Defaults
1. `RendererDefaults.prepare` is called with an `EntityBehaviour` and a `WebGL2RenderingContext`.
2. It checks if the `behaviour.constructor` is exactly `MeshRendererBehaviour`. If not, it returns immediately.
3. The behaviour is cast to `MeshRendererBehaviour`.
4. It checks if `renderer.shader` is falsy. If true, it creates a new `LitShader` using the provided `gl` context and a new `LitMaterial`, assigning it to `renderer.shader`.

## Changing it
### Changing the default material for mesh renderers
1. Modify the instantiation of `new LitMaterial()` inside `RendererDefaults.prepare` to use a different material configuration.
2. Ensure any consuming code that relies on the default white lit material is updated if the material properties change.

## Contracts & pitfalls
- `prepare` assumes the provided `gl` context is valid for shader/material creation.
- The logic strictly applies the default only if `behaviour.constructor` matches `MeshRendererBehaviour`.
- If `renderer.shader` is set externally, this function does not overwrite it.

## Configuration
No configuration.
