# GizmoAxes (`editor/viewport/gizmos/drag/gizmo-axes.ts`)

This file defines utility functions for calculating the directional vectors (axes) used by the gizmo handles in the editor viewport.

## Look here to
- determine the unit vector for a specific gizmo axis (X, Y, or Z)
- calculate the world-space direction vector for a gizmo axis given an entity's transform
- map a handle name string (e.g., "translateXZ") to the corresponding axis indices

## Not here
- The definition of `Transform` or `TransformSpace` (see `omega-game-engine` or `../../scene-editor/transform-space.enum`).
- The implementation details of vector math (handled by `gl-matrix`).

## How it works
### Calculating Unit Axis
1. Call `GizmoAxes.unit(index)` to create a new vector where the component corresponding to `index` is 1, and others are 0.

### Calculating World Axis
1. Call `GizmoAxes.world(transform, space, index)`:
    a. First, call `GizmoAxes.unit(index)` to get the base axis.
    b. If `space` is `TransformSpace.World`, the base axis is returned immediately.
    c. Otherwise, the base axis is transformed by `transform.worldRotationQuat` using `vec3.transformQuat`.
    d. The resulting vector is normalized using `vec3.normalize` before being returned.

### Mapping Handle to Axes
1. Call `GizmoAxes.of(handle)`:
    a. A regular expression `/[XYZ]+$/` is used to extract trailing letters from the `handle` string.
    b. Each extracted letter is mapped to its corresponding `AxisIndex` (0 for X, 1 for Y, 2 for Z) using `'XYZ'.indexOf(letter)`.

## Changing it
### Changing the definition of a unit axis
1. Modify `GizmoAxes.unit(index)` to alter how the initial unit vector is constructed.
2. Ensure any consuming code correctly handles the returned `vec3` structure.

### Modifying world space axis calculation
1. Adjust the logic within `GizmoAxes.world` if the transformation logic needs to change based on `TransformSpace`.
2. Verify that `vec3.normalize` is still required after rotation if the rotation might introduce non-unit vectors.

## Contracts & pitfalls
- `GizmoAxes.unit` always returns a vector of length 1 before any transformation.
- `GizmoAxes.world` always returns a vector of length 1 (normalized) in world space, regardless of the entity's scale.
- `GizmoAxes.of` relies on the handle string ending with one or more characters from "XYZ". If the handle does not end with such characters, it returns an empty array of indices.

## Configuration
No configuration.
