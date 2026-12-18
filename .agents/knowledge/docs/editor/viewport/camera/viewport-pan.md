# ViewportPan (`src/editor/viewport/camera/viewport-pan.ts`)

This class manages the camera panning behavior in the editor, ensuring that the point under the mouse remains fixed in the scene while the camera moves.

## Look here to
- How to implement camera panning that locks the scene point under the mouse.
- Where to modify the camera movement logic when panning is active.
- How to change the depth calculation used when initiating a pan in an orthographic view.
- Where to find the logic that calculates the intersection point on the camera's plane.

## Not here
- The definition of `Camera` or `CameraType` is in `omega-game-engine`.
- The raycasting utilities like `Raycast.viewDirection` are in `../scene-editor/raycast`.
- The structure of the viewport coordinates (`ViewPixel`) or depth (`ViewDepth`) is defined in `./view-depth`.

## How it works
### Initiating Pan
1. `update` is called with a `mouse` pixel.
2. If `this.last` is null (first call), the pan is initiated.
3. `this.held` is set: if `camera.cameraType` is `CameraType.ORTHOGRAPHIC`, `this.held` is set to 1; otherwise, `this.depth.at(camera, mouse)` is used.
4. The function returns, waiting for the next update.

### Panning Movement
1. `update` is called with a new `mouse` pixel, and `this.last` is not null.
2. `this.last` is updated to the current `mouse` position.
3. If the mouse position hasn't changed, the function returns early.
4. `this.onPlane` is called for both the previous (`from`) and current (`mouse`) pixels to find the corresponding 3D points (`a` and `b`).
5. If both `a` and `b` are found, the new camera world position is calculated by taking the camera's current world position and adding the vector difference between `a` and `b`.
6. `camera.transform.setWorldPosition` is called with the calculated new position.

### Calculating Intersection Point
1. `onPlane` is called with a `camera` and a `pixel`.
2. The view direction is obtained via `Raycast.viewDirection(camera)`.
3. A center point is calculated by scaling the camera's world position by `this.held` along the view direction.
4. The ray origin and direction are derived from the pixel using `Raycast.screenPointToRayOrigin` and `Raycast.screenPointToRay`.
5. `Raycast.intersectRayWithPlane` is used to find the 3D point on the plane defined by the center and view direction.

## Changing it
### Changing the initial depth calculation for non-orthographic views
1. Modify the logic inside `update` where `this.held` is set when `!from`.
2. Update the call to `this.depth.at(camera, mouse)` if a different depth source is required.

### Altering the panning plane calculation
1. Modify the `onPlane` method.
2. Adjust how `center` is calculated using `vec3.scaleAndAdd` or change the input to `Raycast.intersectRayWithPlane`.
3. Ensure the `view` direction obtained from `Raycast.viewDirection(camera)` is still appropriate for the desired plane.

## Contracts & pitfalls
- The pan relies on `camera.refreshMatrices()` being called before calculating movement in `update`.
- The calculation of the new camera position relies on the assumption that `a` and `b` (the intersection points) are successfully returned by `onPlane`.
- The behavior of `this.held` dictates whether the pan is purely screen-space (orthographic) or depth-dependent.
- The `end()` method must be called when panning is finished to reset `this.last`.

## Configuration
No configuration.
