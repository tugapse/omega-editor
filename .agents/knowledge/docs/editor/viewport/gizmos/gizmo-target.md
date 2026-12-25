# GizmoTarget (`editor/viewport/gizmos/gizmo-target.ts`)

This file provides static utility methods to determine if a `SceneEntity` exists in the 3D world space and to calculate the vertices defining its bounding box or target points.

## Look here to
- determine if a `SceneEntity` should be considered part of the 3D world for gizmo rendering
- get the specific world-space vertices for an entity's bounding box or target area
- find the vertices for an entity that has a `UiCanvas` behaviour
- find the vertices for an entity that has a `RendererBehaviour`

## Not here
- The definition of `SceneEntity` or its behaviours (`UiRect`, `UiCanvas`, `RendererBehaviour`) ([omega-game-engine]).
- The implementation details of `CubePrimitive` or `vec3` ([gl-matrix]).

## How it works
### Determining World Presence
1. Call `GizmoTarget.isInWorld(entity)`: Checks if the entity lacks a `UiRect` behaviour AND if its `UiCanvas` behaviour (if present) does not have a `mode` set to 'screen'.

### Calculating Target Vertices
1. Call `GizmoTarget.vertices(entity)`:
    a. Check if the entity has a `UiCanvas` behaviour. If yes, calculate vertices based on `canvas.worldSize` and `canvas.unitsPerMetre`.
    b. If no `UiCanvas`, check for `RendererBehaviour`. If present, return the vertices from `renderer.mesh?.meshData?.vertices` or default to `new CubePrimitive().vertices`.
    c. If no `RendererBehaviour`, default to `new CubePrimitive().vertices`.

## Changing it
### Modifying World Space Definition
1. Update the logic inside `GizmoTarget.isInWorld(entity)` to change the criteria for world presence (e.g., checking for a different behaviour or mode).

## Contracts & pitfalls
- `isInWorld` assumes that if `UiCanvas` exists, its `mode` property is correctly set to 'screen' or something else.
- `vertices` relies on `renderer.mesh?.meshData?.vertices` being available if `RendererBehaviour` is present; otherwise, it falls back to `CubePrimitive`.

## Configuration
No configuration.
