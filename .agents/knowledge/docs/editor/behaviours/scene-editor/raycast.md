# Raycast (`src/editor/behaviours/scene-editor/raycast.ts`)

This file provides static utility methods for performing raycasting calculations, converting screen coordinates to world-space rays, and finding intersections with planes within the scene editor context.

## Look here to
- How do I get the world-space ray direction from a 2D screen point given a camera?
- What is the starting point (origin) of a ray cast from a screen point?
- How do I calculate the intersection point between a ray and a defined plane?
- How is the screen point converted into Normalized Device Coordinates (NDC)?

## Not here
- Camera or Mouse definitions: These are imported from `omega-game-engine`.
- Matrix math implementation details: Handled by `gl-matrix`.

## How it works
### Calculating Ray Direction (Perspective)
1. Call `Raycast.screenPointToRay(camera, game, position)` to get the ray direction.
2. Convert the input `position` to NDC using `Raycast.toNdc`.
3. Create clip coordinates (`vec4`) from the NDC values, setting Z to -1.0 and W to 1.0.
4. Invert the camera's projection matrix (`invProj`).
5. Transform clip coordinates to eye coordinates using `invProj`.
6. Set the eye coordinate Z to -1.0 and W to 0.0.
7. Invert the camera's view matrix (`invView`).
8. Transform eye coordinates to world coordinates using `invView`.
9. Normalize the resulting world coordinates to get the final ray direction.

### Calculating Ray Origin (Orthographic)
1. Call `Raycast.screenPointToRayOrigin(camera, position)`.
2. If `camera.cameraType` is not `ORTHOGRAPHIC`, return the camera's world position (`camera.transform.worldPosition`).
3. If orthographic, convert `position` to NDC using `Raycast.toNdc`.
4. Calculate the inverse of the combined projection and view matrix (`inverse`).
5. Transform the NDC point (with Z=-1, W=1) using `inverse` to get point `p`.
6. Normalize the resulting point by its W component to return the world-space origin.

### Calculating View Direction
1. Call `Raycast.viewDirection(camera)`.
2. Invert the camera's view matrix (`invView`).
3. Transform the vector (0, 0, -1, 0) using `invView` to find the direction vector `d`.
4. Normalize `d` and return it.

### Ray-Plane Intersection
1. Call `Raycast.intersectRayWithPlane(rayOrigin, rayDirection, planeOrigin, planeNormal)`.
2. Calculate the denominator: the dot product of `rayDirection` and `planeNormal`.
3. If the absolute value of the denominator is greater than 0.0001 (to avoid parallel rays), calculate the parameter `t`.
4. Calculate the intersection point by scaling and adding `rayOrigin` by `rayDirection` multiplied by `t`.
5. Return the intersection point or `null` if the denominator is near zero.

## Changing it
### Adjusting NDC calculation for different viewport scaling
1. Modify the `toNdc` private method in `src/editor/behaviours/scene-editor/raycast.ts`.
2. Update the division factors (`CanvasViewport.rendererWidth` and `CanvasViewport.rendererHeight`) if the viewport scaling logic changes.

### Changing the ray origin calculation for orthographic cameras
1. Modify `Raycast.screenPointToRayOrigin` in `src/editor/behaviours/scene-editor/raycast.ts`.
2. Adjust the matrix multiplication or the coordinate transformation if the orthographic projection setup changes.

## Contracts & pitfalls
- The `screenPointToRay` function assumes standard perspective projection matrices are correctly set up on the `Camera` object.
- `intersectRayWithPlane` fails or returns `null` if the ray direction is parallel to the plane normal (denominator is near zero).
- `toNdc` relies on `CanvasViewport.rendererWidth` and `CanvasViewport.rendererHeight` being correctly set before being called.

## Configuration
No configuration.
