# GizmoTarget (`editor/viewport/gizmos/gizmo-target.ts`)

This file provides static utility methods for determining if a `SceneEntity` exists in the 3D world space and calculating the vertices defining its bounding box for gizmo rendering.

## Look here to
- determine if a `SceneEntity` should be considered part of the 3D world for gizmo purposes
- calculate the specific vertices for a gizmo target based on an entity's components
- find the default vertices used when an entity has no rendering components

## Not here
- The definition of `SceneEntity` or its component behaviors (`UiRect`, `UiCanvas`, `RendererBehaviour`) ([omega-game-engine]).
- The implementation details of `CubePrimitive` or `ParticleSystemBehaviour` ([omega-game-engine]).

## How it works
### Determining World Presence
1. Call `GizmoTarget.isInWorld(entity)`: Checks if the entity lacks a `UiRect` behaviour AND if its `UiCanvas` behaviour (if present) does not have a `mode` set to 'screen'.

### Calculating Gizmo Vertices
1. Call `GizmoTarget.vertices(entity)`:
    a. Check for `UiCanvas` behaviour: If present, calculate vertices based on `canvas.worldSize` and `canvas.unitsPerMetre`.
    b. Check for `RendererBehaviour`:
        i. If the renderer is an instance of `ParticleSystemBehaviour`, return fixed vertices based on `SMALL`.
        ii. If the renderer exists but is not a particle system, use `renderer.mesh?.meshData?.vertices` if available, otherwise use the vertices from a `CubePrimitive`.
    c. If no renderer behaviour is found, return the vertices from a `CubePrimitive`.

## Changing it
### Adjusting world visibility criteria
1. Modify the logic within `GizmoTarget.isInWorld(entity)` to change the conditions for excluding UI elements from world space.

### Modifying gizmo shape for particle systems
1. Change the hardcoded `SMALL` constant or the returned vertices within the `ParticleSystemBehaviour` check in `GizmoTarget.vertices(entity)`.

## Contracts & pitfalls
- `isInWorld` relies on the specific structure of `UiCanvas` (checking for `mode: 'screen'`) and the presence/absence of `UiRect` on `SceneEntity`.
- `vertices` assumes that if a `RendererBehaviour` exists, its mesh data (`meshData?.vertices`) is correctly populated if it's not a particle system.
- The constant `SMALL` dictates the size of the default bounding box for particle systems.

## Configuration
No configuration.
