# FrontPlacementSpec (`editor/scene/entities/front-placement.spec.ts`)

This file contains unit tests verifying the placement logic of `FrontPlacement` across various scene configurations, including empty scenes, static objects, and terrain.

## Look here to
- verify how `FrontPlacement.place` positions an entity based on camera view in an empty scene
- test if an entity correctly settles onto the surface of another object in the scene
- check the behavior of `FrontPlacement.place` when the scene contains a custom `TerrainBehaviour`
- confirm the resulting world position when using an `ORTHOGRAPHIC` camera type
- validate that `PointLight` entities are positioned correctly relative to the ground plane

## Not here
- The core implementation of `FrontPlacement.place` logic itself (it is tested here)
- The definition of `Camera`, `Scene`, `Mesh`, or `TerrainBehaviour` (these are imported from `omega-game-engine`)
- The implementation details of `CubePrimitive` or `MeshRendererBehaviour`

## How it works
### Testing placement in an empty scene
1. A `Camera` is created with a specified position and target.
2. `FrontPlacement.place` is called with an entity, an empty scene, and the camera.
3. The resulting world position is asserted against expected coordinates.

### Testing placement on a static object
1. A target object (e.g., `cube(3)`) and a movable entity (`cube()`) are set up in a scene.
2. `FrontPlacement.place` is called.
3. The lowest point of the entity is checked against the calculated top surface of the target object.

### Testing placement on terrain
1. A `SceneEntity` is configured with a custom `TerrainBehaviour` defining `heightAt` and `raycast`.
2. The entity is placed using `FrontPlacement.place` with the terrain in the scene.
3. The entity's lowest point is asserted to match the terrain height at the calculated X/Z coordinates.

### Testing placement with Orthographic camera
1. A `Camera` is instantiated and its `cameraType` is explicitly set to `CameraType.ORTHOGRAPHIC`.
2. `FrontPlacement.place` is called.
3. The resulting world position is asserted to match the camera's target plane coordinates.

## Changing it
### Adjusting placement distance in empty scenes
1. Modify the expected Z coordinate in the `it('goes a few metres ahead in an empty scene', ...)` test case.
2. If the underlying placement logic needs adjustment, modify the `FrontPlacement.place` implementation (outside this test file).

### Changing terrain interaction logic
1. Modify the `ground` function within the `it('goes on top of the terrain, even when the camera looks at the sky', ...)` test to change the height calculation.
2. Ensure the `raycast` implementation within the test setup correctly reflects the desired terrain interaction model.

## Contracts & pitfalls
- The test assumes that `FrontPlacement.place` correctly utilizes the camera's orientation and position to determine the placement point.
- The `lowest` helper function relies on the `MeshRendererBehaviour` being present and having a `Mesh` with `meshData` containing `vertices`.
- The terrain test relies on the custom `raycast` function returning a valid intersection point (`t > 0`).

## Configuration
No configuration.
