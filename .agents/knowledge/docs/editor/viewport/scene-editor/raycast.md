# Raycast (`editor/viewport/scene-editor/raycast.ts`)

This file provides static utility methods for performing raycasting calculations, such as converting screen coordinates to world-space rays and calculating intersections with geometric planes.

## Look here to
- determine the world-space direction of a ray originating from a screen point given a camera.
- find the world-space starting point of a ray for both perspective and orthographic cameras.
- calculate where a ray intersects an infinite plane defined by a point and a normal.
- understand how screen pixel coordinates are transformed into Normalized Device Coordinates (NDC).

## Not here
- The definition of the `Camera` object or its matrices ([omega-game-engine]).
- The definition of `Mouse.mousePosition` ([omega-game-engine]).
- The logic for rendering or using the calculated ray/intersection points.

## How it works
### Calculating Ray Direction (Perspective)
1. Call `Raycast.screenPointToRay(camera, position)`.
2. If `camera.cameraType` is not `ORTHOGRAPHIC`, convert screen `position` to NDC using `Raycast.toNdc`.
3. Invert the camera's projection matrix (`invProj`).
4. Transform NDC coordinates using `invProj` to get eye coordinates.
5. Set the Z and W components of eye coordinates to specific values (`-1.0` and `0.0`).
6. Invert the camera's view matrix (`invView`).
7. Transform eye coordinates using `invView` to get world coordinates.
8. Normalize the resulting world coordinates to form the ray direction.

### Calculating Ray Origin (Orthographic)
1. Call `Raycast.screenPointToRayOrigin(camera, position)`.
2. If `camera.cameraType` is `ORTHOGRAPHIC`, convert screen `position` to NDC using `Raycast.toNdc`.
3. Calculate the combined inverse matrix by multiplying and inverting `camera.projectionMatrix` and `camera.viewMatrix`.
4. Transform the NDC point using the inverse matrix.
5. Return the resulting world coordinates.

### Calculating Ray Origin (Perspective)
1. Call `Raycast.screenPointToRayOrigin(camera, position)`.
2. If `camera.cameraType` is not `ORTHOGRAPHIC`, return a clone of `camera.transform.worldPosition`.

### Calculating View Direction
1. Call `Raycast.viewDirection(camera)`.
2. Invert the camera's view matrix (`invView`).
3. Transform the vector `(0, 0, -1, 0)` using `invView` to find the camera's forward direction in world space.
4. Normalize the resulting vector.

### Intersecting Ray with Plane
1. Call `Raycast.intersectRayWithPlane(rayOrigin, rayDirection, planeOrigin, planeNormal)`.
2. Calculate the denominator: the dot product of `rayDirection` and `planeNormal`.
3. If the absolute value of the denominator is greater than `0.0001`, calculate the parameter $t$ using the dot product of the vector from `planeOrigin` to `rayOrigin` and `planeNormal`, divided by the denominator.
4. Calculate the intersection point by scaling and adding `rayOrigin` by `rayDirection` multiplied by $t$.
5. Return the intersection point or `null` if the denominator is near zero.

## Changing it
### Adjusting NDC Calculation
1. Modify the `Raycast.toNdc` method in `editor/viewport/scene-editor/raycast.ts`.
2. Update the division factors (`CanvasViewport.rendererWidth` or `CanvasViewport.rendererHeight`) if the viewport scaling logic changes.

### Changing Ray Origin for Perspective Cameras
1. Modify the `Raycast.screenPointToRayOrigin` method in `editor/viewport/scene-editor/raycast.ts`.
2. If the starting point logic needs to change for non-orthographic cameras, update the return statement using `camera.transform.worldPosition`.

## Contracts & pitfalls
- `screenPointToRay` assumes that the camera's projection and view matrices are correctly calculated and invertible.
- `intersectRayWithPlane` returns `null` if the ray is parallel to the plane (denominator is near zero).
- `toNdc` assumes `CanvasViewport.rendererWidth` and `CanvasViewport.rendererHeight` are positive and correctly reflect the current rendering surface size.

## Configuration
No configuration.
