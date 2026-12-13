# CameraFocus (`src/editor/scene/camera-focus.ts`)

This file provides utility functions for calculating camera positions and distances based on scene entities, entity bounding radii, and desired field of view.

## Look here to
- calculate the required camera position to frame a target point given a radius and field of view
- determine the effective radius of an entity and its children within a scene
- find the appropriate distance for the camera to maintain focus on a target
- understand the constraints on the camera's distance when focusing

## Not here
- The definition of `SceneEntity` or `Scene` structure ([omega-game-engine](/omega-game-engine.md)).
- The implementation details of `RendererBehaviour` or its `worldBounds` method.

## How it works
### Calculating Entity Radius
1. `entityRadius` iterates over all objects in the scene (or just the entity itself if the scene is null/undefined).
2. It filters objects using `isUnder` to only consider entities that are descendants of the input `entity`.
3. For each relevant entity, it checks if the `RendererBehaviour`'s `worldBounds` encompasses the camera origin.
4. The radius is updated to the maximum of the current radius and the distance from the camera origin to the entity's bounding sphere edge.

### Calculating Focus Position
1. `focusPosition` calculates the required distance based on the `radius` and `fieldOfView`. If `radius` is 0, it defaults to `EMPTY_DISTANCE` (8). Otherwise, it calculates distance using trigonometry based on the half-angle of the FOV.
2. It normalizes the `forward` vector.
3. It calculates the final position by scaling the `forward` vector by the negative distance and adding it to the `target` world position.

### Determining Focus Point Distance
1. `focusPointDistance` takes a `current` distance and clamps it between a minimum of 8 and a maximum of 80. If `current` is not a finite number, it defaults to 20.

## Changing it
### Adjusting minimum/maximum focus distance
1. Modify the `MIN_DISTANCE` constant to change the minimum required distance for focusing.
2. Modify the `EMPTY_DISTANCE` constant to change the default distance when the entity radius is zero.
3. Modify the clamping limits (8 and 80) within `focusPointDistance` to change the allowed range for the camera distance.

## Contracts & pitfalls
- `entityRadius` assumes that if `RendererBehaviour` exists, `worldBounds` correctly calculates the entity's spatial extent relative to the camera origin.
- `isUnder` relies on the `transform.parent` chain being correctly linked up to the root entity.
- `focusPosition` uses `Math.max(fieldOfView, 10)` to prevent division by zero or extreme values when calculating the half-angle.
- `focusPointDistance` relies on `Number.isFinite(current)` to determine if a sensible starting distance should be used.

## Configuration
No configuration.
