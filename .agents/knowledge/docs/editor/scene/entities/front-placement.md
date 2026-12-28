# FrontPlacement (`editor/scene/entities/front-placement.ts`)

This file manages the logic for placing new entities relative to the editor camera, ensuring they appear in front of the view and correctly positioned on the terrain or in the air.

## Look here to
- How to position a new entity relative to the current camera view?
- What determines the vertical offset (lift) for different types of entities (e.g., lights, particles)?
- How to find the precise point on the terrain where the camera is currently looking?
- How to adjust an entity's rotation so it faces the camera when placed?

## Not here
- The definition of the scene structure or entity types: See `omega-game-engine`.
- The raycasting implementation details: See [editor/assets/explorer/scene-raycast.md](/editor/assets/explorer/scene-raycast.md).
- The logic for 2D viewport pivot calculations: See [editor/viewport/camera/viewport-2d.md](/editor/viewport/camera/viewport-2d.md).

## How it works
### Placing an entity in front of the camera
1. Filter scene objects to exclude those already parented to the entity being placed using `FrontPlacement.isPartOf`.
2. Determine the placement coordinates and ground status by calling `FrontPlacement.spot` on the filtered objects and the camera.
3. Calculate the necessary vertical lift using `FrontPlacement.lift` based on the entity type.
4. Set the entity's world position using the calculated point and lift.
5. If the entity is readable (`FrontPlacement.isRead`), calculate the required yaw rotation based on the camera's position relative to the placement point and set the entity's local rotation.
6. Update the entity's transformation matrices.

### Determining the placement spot
1. Get the camera's world position (`eye`) and forward direction.
2. If the camera is `CameraType.ORTHOGRAPHIC`, return a 2D pivot point without ground detection.
3. For other types, calculate the maximum reach based on `REACH` or camera height multiplied by `REACH_HEIGHTS`.
4. Perform a scene raycast using `SceneRaycast.scene` against the scene objects.
5. If a hit occurs within reach, determine the terrain top at the hit point using `FrontPlacement.terrainTop`. If a higher top exists, update the hit point's Y coordinate. Return the hit point and `onGround: true`.
6. If no hit occurs, calculate a point along the forward vector at `AIR_DISTANCE`. Check for terrain top there; if found, adjust the point's Y and return.
7. As a fallback, calculate a point along the forward vector based on the inverse of the forward vector's Y component, if positive and within reach, returning it as grounded.
8. Otherwise, return the calculated point and `onGround: false`.

### Calculating terrain height at a point
1. Map over all scene objects, attempting to get the height at the given point using `e.getBehaviour(TerrainBehaviour)?.heightAt`.
2. Filter out any undefined heights.
3. Return the maximum of the collected heights, or `undefined` if no terrains were found.

### Calculating entity lift
1. Check for specific entity types: if it's a `Camera`, `Light`, or has a global `PostProcessVolume`, return `STAND_HEIGHT`.
2. If it has a `WaterBehaviour`, return `WATER_DEPTH`.
3. If it has a `ReflectionProbe` or a non-global `PostProcessVolume`, return half of its local scale on the Y-axis.
4. If it has a `ParticleSystemBehaviour`, delegate lift calculation to `ParticleEntities.lift`.
5. If it has a `RendererBehaviour` with vertices, calculate the lowest vertex's Y coordinate in world space using the model matrix and return the negative of that lowest value.
6. Otherwise, return 0.

## Changing it
### Adjusting the maximum placement distance
1. Modify the constant `AIR_DISTANCE` to change the default distance entities are placed when no terrain is hit.
2. If the change affects how far entities are placed, review the logic in `FrontPlacement.spot` to ensure the new distance interacts correctly with `REACH`.

### Changing the default standing height for specific components
1. Modify the constant `STAND_HEIGHT` to change the default vertical offset for cameras, lights, and global post-process volumes.
2. If you need a different height for a specific entity type (e.g., a specific type of volume), modify the conditional logic within `FrontPlacement.lift`.

## Contracts & pitfalls
- The `FrontPlacement.spot` function relies on `SceneRaycast.scene` returning a valid hit object when geometry is present.
- The `FrontPlacement.terrainTop` assumes that `TerrainBehaviour.heightAt` provides a consistent height value for the given 2D coordinates.
- The lift calculation for `RendererBehaviour` relies on the entity's `modelMatrix` being correctly updated before `FrontPlacement.place` is called.
- `FrontPlacement.isPartOf` traverses up the parent chain; if parent relationships are inconsistent, placement might fail or place entities incorrectly.

## Configuration
No configuration.
