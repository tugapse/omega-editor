# FrontPlacement (`src/editor/scene/entities/front-placement.ts`)

This file provides static methods to calculate a precise placement point for a new entity directly in front of the editor camera, ensuring it rests correctly on the scene geometry.

## Look here to
- How do I place a new entity in front of the camera so it sits on the terrain?
- Where is the logic for determining the correct height offset for different entity types (e.g., Camera, Light, Water)?
- How is the placement point calculated when the camera is in ORTHOGRAPHIC mode?
- How can I check if an entity is part of another entity hierarchy?

## Not here
- The raycasting implementation itself: detailed in [editor/assets/explorer/scene-raycast.md](/editor/assets/explorer/scene-raycast.md).
- The 2D viewport pivot calculation: detailed in [editor/viewport/camera/viewport-2d.ts](/editor/viewport/camera/viewport-2d.md).
- The definition of scene entities or behaviors: these are imported from `omega-game-engine`.

## How it works
### Placing an entity in front of the camera
1. `FrontPlacement.place(entity, scene, camera)` is called.
2. It filters out entities that are part of the `entity` being placed using `FrontPlacement.isPartOf`.
3. It calls `FrontPlacement.spot(others, camera)` to determine the target `point` and `onGround` status.
4. If `onGround` is true, it calculates the vertical `lift` using `FrontPlacement.lift(entity)`.
5. The entity's world position is set using `entity.transform.setWorldPosition(point[0], point[1] + lift, point[2])`.
6. If `FrontPlacement.isRead(entity)` is true, it calculates and sets the entity's local rotation based on the camera's eye position relative to the placement point.
7. Finally, `entity.transform.updateMatrices()` is called.

### Determining the placement spot
1. `FrontPlacement.spot(objects, camera)` retrieves the camera's world position (`eye`) and forward direction.
2. If `camera.cameraType` is `CameraType.ORTHOGRAPHIC`, it returns a pivot point without ground detection.
3. If not orthographic, it calculates the maximum `reach` based on `REACH` or camera height.
4. It performs a raycast using `SceneRaycast.scene` against the provided `objects`.
5. If a hit occurs within `reach`, it checks for terrain height using `FrontPlacement.terrainTop` and adjusts the hit point's Y coordinate if necessary.
6. If no hit, it calculates a point at `AIR_DISTANCE` along the forward vector. If terrain is found there, it adjusts the point's Y.
7. As a fallback, it checks for a point directly below the camera's current position along the forward vector.

### Finding the highest terrain at a point
1. `FrontPlacement.terrainTop(objects, point)` iterates over all objects.
2. For each object, it attempts to get the height at the given (X, Z) coordinates using `e.getBehaviour(TerrainBehaviour)?.heightAt`.
3. It returns the maximum height found, or `undefined` if no object provides a height.

### Calculating entity lift height
1. `FrontPlacement.lift(entity)` checks for specific entity types:
    - If `entity` is `Camera`, `Light`, or `FrontPlacement.isRead(entity)` is true, it returns `STAND_HEIGHT`.
    - If the entity has `WaterBehaviour`, it returns `WATER_DEPTH`.
    - If the entity has `ReflectionProbe`, it returns half of its local scale on the Y-axis.
    - Otherwise, it calculates the lowest vertex of the entity's mesh in world space using its model matrix and returns the negative of that lowest Y value.

## Changing it
### Adjusting the maximum placement distance
1. Modify the constant `REACH` at the top of the file to change the maximum distance for raycasting.
2. Modify the constant `AIR_DISTANCE` to change the default distance when no terrain is hit.
3. Modify `REACH_HEIGHTS` if the reach should scale differently based on camera height.

### Changing the default height for specific entities
1. Modify the constant `STAND_HEIGHT` to change the default vertical offset for entities like Cameras and Lights.
2. Modify the constant `WATER_DEPTH` to change the offset for entities with `WaterBehaviour`.

## Contracts & pitfalls
- The `FrontPlacement.spot` logic relies on `SceneRaycast.scene` accurately reporting the hit point and whether it is within the calculated `reach`.
- `FrontPlacement.terrainTop` assumes that if `TerrainBehaviour` is present, `heightAt(x, z)` returns a meaningful height relative to the scene origin.
- The `lift` calculation for generic meshes assumes the mesh's vertices are correctly defined relative to the entity's local coordinate system and that the model matrix correctly transforms them.
- The rotation calculation in `FrontPlacement.place` assumes the camera's forward vector is aligned with the desired rotation axis (Y-axis rotation).

## Configuration
No configuration.
