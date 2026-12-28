# ParticleShapeHandles (`src/editor/viewport/particles/particle-shape-handles.ts`)

This file defines the geometric handles used to interactively resize particle shapes within the editor viewport, providing static methods to retrieve and calculate handle positions based on the shape's current state.

## Look here to
- determine which `ShapeHandle`s are available for a specific `ParticleShapeType`
- find the calculated size value for a `ShapeHandle` given a target screen coordinate
- understand the specific geometric definitions for `RADIUS`, `WIDTH`, `HEIGHT`, `DEPTH`, and `ANGLE` handles
- see how the `ParticleShapeHandles.of` method selects handles based on `shape.type`

## Not here
- The definition of `ParticleShape` or `ParticleShapeType` (see `omega-game-engine`)
- The implementation of the projection function used in `sizeAt` (passed as an argument)

## How it works
### Getting available handles
1. Call `ParticleShapeHandles.of(shape)` with a `ParticleShape` instance.
2. A `switch` statement checks `shape.type`.
3. Based on the type (`Sphere`, `Hemisphere`, `Circle`, `Cone`, `Box`, `Edge`), the corresponding array of predefined `ShapeHandle` constants (`RADIUS`, `ANGLE`, etc.) is returned.
4. If the type is not explicitly listed, an empty array is returned.

### Calculating size at screen point
1. Call `ParticleShapeHandles.sizeAt(handle, shape, to, project)` providing a specific `ShapeHandle`, the `ParticleShape`, the target screen point (`to`), and the projection function (`project`).
2. The function initializes `size` using `shape[handle.size]`.
3. It iterates up to 8 times, calculating the projected positions (`here` and `next`) for the current `size` and `size + step`.
4. If projection fails for either point, the loop breaks.
5. If the projected points are too close to the camera (long < 1e-3), the loop breaks.
6. The `size` is updated iteratively using a projection formula involving the target point (`to`) and the projected points (`here`, `next`).
7. Finally, the calculated `size` is clamped using `handle.min` and `handle.max` and rounded according to the handle's type before being returned.

## Changing it
### Adjusting handle availability for a new shape type
1. Update the `switch` statement inside `ParticleShapeHandles.of` to include the new `ParticleShapeType`.
2. Determine which existing `ShapeHandle`s (e.g., `RADIUS`, `WIDTH`) are appropriate for the new type.
3. Return the appropriate array of handles from the `switch` case.

### Modifying the size calculation logic in `sizeAt`
1. Modify the iteration loop within `ParticleShapeHandles.sizeAt` to change how `step` is calculated or how the projection update formula is applied.
2. Ensure the `clamp` function correctly respects the `min` and `max` defined on the specific `ShapeHandle` being used.

## Contracts & pitfalls
- The `at` function within each `ShapeHandle` must correctly calculate the point in the entity's space based on the input `ParticleShape`.
- `sizeAt` relies on the `project` function returning `null` when the point is behind the camera; this must be handled correctly by the caller.
- The iteration limit (8) and the step calculation logic in `sizeAt` are specific to the current implementation and should not be altered without understanding the underlying projection geometry.
- The `ANGLE` handle calculation uses `Math.PI` and assumes input angles are in degrees (0-90).

## Configuration
No configuration.
