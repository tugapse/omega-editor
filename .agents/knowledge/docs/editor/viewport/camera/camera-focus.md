# CameraFocus (`src/editor/viewport/camera/camera-focus.ts`)

This file provides static utility methods for calculating the required camera position and effective radius needed to frame a specific entity within a scene.

## Look here to
- How do I calculate the maximum effective radius of an entity and its children in the scene?
- What is the formula to determine the ideal camera position given a target, radius, and FOV?
- Where is the logic to clamp the camera distance between 8m and 80m?
- How is the relationship between entities (descendant/ancestor) checked?

## Not here
- The definition of `SceneEntity` or `Scene` structure: provided by `omega-game-engine`.
- The core rendering logic or `RendererBehaviour` implementation: handled by `omega-game-engine`.

## How it works
### Calculating Effective Radius
1. `CameraFocus.radius` iterates over all objects in the scene (or just the entity itself if the scene is null).
2. It filters objects using `CameraFocus.isUnder` to only consider descendants of the target entity.
3. It checks if the object has a `RendererBehaviour` and if its `worldBounds` encompass the camera origin.
4. The radius is updated by taking the maximum of the current radius and the distance from the origin to the object's bounds center plus its radius.

### Calculating Ideal Position
1. `CameraFocus.position` calculates the required distance based on the entity's radius and the field of view.
2. The distance is clamped by `MIN_DISTANCE` if the radius is non-zero, or defaults to `EMPTY_DISTANCE` if the radius is zero.
3. The resulting camera position is calculated by moving backward along the camera's current `forward` vector by the calculated distance from the `target` point.

### Clamping Distance
1. `CameraFocus.pointDistance` takes the input distance and ensures it is between 8 and 80, defaulting to 20 if the input is not finite.

## Changing it
### Adjusting the minimum distance for focusing
1. Modify the constant `MIN_DISTANCE` at the top of `src/editor/viewport/camera/camera-focus.ts`.
2. Verify that `CameraFocus.position` correctly uses this value in its distance calculation.

### Changing the camera distance bounds
1. Modify the constant `EMPTY_DISTANCE` or the hardcoded values (8 and 80) within `CameraFocus.pointDistance` in `src/editor/viewport/camera/camera-focus.ts`.

## Contracts & pitfalls
- `CameraFocus.radius` assumes that if an object's `worldBounds` are checked against the camera origin, the distance calculation `vec3.distance(origin, sphere.center) + sphere.radius` correctly represents the required framing distance.
- `CameraFocus.position` relies on the input `forward` vector being a normalized direction vector.
- `CameraFocus.isUnder` relies on the `transform.parent` chain correctly traversing up the scene hierarchy.
- The `RendererBehaviour` must correctly implement `worldBounds` for the radius calculation to be accurate.

## Configuration
No configuration.
