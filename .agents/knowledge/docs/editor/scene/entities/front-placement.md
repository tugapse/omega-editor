# FrontPlacement (`src/editor/scene/entities/front-placement.ts`)

This file provides static methods to calculate a placement point directly in front of the editor camera, ensuring the entity rests on the terrain or in the air at a specified distance.

## Look here to
- How to place a new `SceneEntity` relative to the current camera view?
- What is the logic for determining if a placement point is on the ground?
- How to adjust the placement height for cameras or lights?
- How to place an entity when the camera is in `ORTHOGRAPHIC` mode?

## Not here
- The definition of `SceneEntity` or `Camera` structure: defined in `omega-game-engine`.
- The raycasting implementation details: handled by [editor/assets/explorer/scene-raycast.md](/editor/assets/explorer/scene-raycast.md).
- The 2D viewport pivot calculation: handled by [editor/viewport/camera/viewport-2d.md](/editor/viewport/camera/viewport-2d.md).

## How it works
### Placing an entity in front of the camera
1. `FrontPlacement.place` is called with the `entity`, `scene`, and `camera`.
2. It filters out entities that are part of the `entity` being placed using `FrontPlacement.isPartOf`.
3. It calls `FrontPlacement.spot` to find the target `point` and `onGround` status.
4. If `onGround` is true, it calculates a vertical `lift` using `FrontPlacement.lift`.
5. The entity's world position is set using `entity.transform.setWorldPosition(point[0], point[1] + lift, point[2])`.
6. The entity's matrices are updated via `entity.transform.updateMatrices()`.

### Determining the placement spot
1. `FrontPlacement.spot` retrieves the camera's world position (`eye`) and forward direction.
2. If `camera.cameraType` is `ORTHOGRAPHIC`, it returns a 2D pivot point immediately.
3. Otherwise, it calculates the maximum reach based on `REACH` or camera height multiplied by `REACH_HEIGHTS`.
4. It performs a raycast using `SceneRaycast.scene` against scene objects.
5. If the ray hits within reach, it checks for terrain height using `FrontPlacement.terrainTop`. If a higher surface is found, the hit point's Y is adjusted.
6. If no hit occurs, it calculates a point at `AIR_DISTANCE` along the forward vector.
7. If that point has terrain beneath it (via `terrainTop`), the point is adjusted to the terrain height.
8. If all else fails, it checks for a vertical intersection to the floor based on the forward vector's Y component.
9. If no valid spot is found, it returns the furthest point along the forward vector with `onGround: false`.

## Changing it
### Adjusting the maximum placement distance
1. Modify the constant `REACH` or `AIR_DISTANCE` at the top of the file.
2. If the change affects how terrain height is checked, review `FrontPlacement.spot` logic.

### Changing how entities stand on terrain
1. Modify the `STAND_HEIGHT` constant if a default height for lights/cameras needs adjustment.
2. If specific entity types require different vertical offsets, modify `FrontPlacement.lift`.

## Contracts & pitfalls
- `FrontPlacement.place` assumes the `entity` is already registered in the `scene` or is ready to be placed into it.
- `FrontPlacement.spot` relies on `SceneRaycast.scene` correctly identifying all relevant objects in `scene.objects`.
- `FrontPlacement.terrainTop` relies on entities having a `TerrainBehaviour` that correctly implements `heightAt(x, z)`.
- `FrontPlacement.lift` assumes that for non-camera/non-light entities, the lowest point of the mesh, when transformed by the model matrix, corresponds to the base height.

## Configuration
No configuration.
