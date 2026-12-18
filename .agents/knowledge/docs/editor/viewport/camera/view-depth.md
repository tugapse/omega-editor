# ViewDepth (`src/editor/viewport/camera/view-depth.ts`)

This file calculates the depth value for a specific pixel within the viewport, determining how far away the visible content is from the camera.

## Look here to
- How do I calculate the depth for a given pixel in the viewport?
- What is the default depth used when no geometry is hit by the ray?
- How is the final depth clamped or scaled based on camera height?
- Where is the raycast logic for scene intersection performed?

## Not here
- The definition of a `Scene` or `Camera` object: these are provided by `omega-game-engine`.
- The implementation of `Raycast.screenPointToRay`: this is located in `../scene-editor/raycast`.
- The implementation of scene raycasting: this is in [editor/assets/explorer/scene-raycast.md](/editor/assets/explorer/scene-raycast.md).

## How it works
### Calculating Pixel Depth
1. The `at` method retrieves the camera's world position (`eye`) and calculates the camera's height (`height`).
2. A ray is generated from the camera through the input `pixel` using `Raycast.screenPointToRay(camera, pixel)`.
3. The scene is accessed via the constructor's closure (`this.scene()`).
4. The scene is checked for a hit using `SceneRaycast.scene(scene, eye, ray)?.point`.
5. A fallback distance to the ground (`toGround`) is calculated based on the ray's vertical component.
6. An initial `distance` is set to the maximum of `AIR_DISTANCE` or the camera's `height`.
7. If a `hit` point exists, `distance` is updated to the distance between `eye` and `hit`.
8. If no `hit` exists but `toGround` is positive, `distance` is set to `toGround`.
9. The final `depth` is calculated by projecting the `distance` along the view direction: `distance * vec3.dot(ray, Raycast.viewDirection(camera))`.
10. The returned depth is clamped between `NEAREST_DEPTH` and `FARTHEST_DEPTH` or the camera's height scaled by `FARTHEST_HEIGHTS`.

## Changing it
### Adjusting Default Depth Behavior
1. Modify the `AIR_DISTANCE` constant to change the default depth when no scene geometry is present.
2. Modify the `NEAREST_DEPTH` constant to adjust the minimum returned depth value.
3. Modify the `FARTHEST_DEPTH` or `FARTHEST_HEIGHTS` constants to change the maximum depth calculation.

## Contracts & pitfalls
- The `scene` function provided in the constructor must return a valid `Scene` object or `null`/`undefined` when called.
- The `camera` passed to `at` must have its transformation matrices up to date for `camera.transform.worldPosition` to be accurate.
- The calculation relies on `Raycast.viewDirection(camera)` being correctly oriented relative to the ray.
- The fallback logic for `toGround` assumes the ray's vertical component (`ray[1]`) is meaningful for ground estimation.

## Configuration
No configuration.
