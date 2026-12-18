# GizmoView (`src/editor/viewport/gizmos/drag/gizmo-view.ts`)

This file provides the core logic for transforming world coordinates to screen coordinates and vice-versa, enabling the rendering and interaction of gizmos within the viewport based on the current camera state.

## Look here to
- How to convert a world point (`vec3`) into pixel coordinates (`ScreenPoint`) on the screen.
- How to calculate the on-screen size of a gizmo at a specific world point.
- How to determine the world point where a ray originating from a pixel intersects a defined plane.
- How to find the world point where a ray intersects a defined line segment.
- How to calculate the screen movement corresponding to a small step in world space.

## Not here
- The definition of `ScreenPoint`: This is a simple interface defined within this file.
- The implementation of `Raycast`: Raycasting utilities are imported from [../../scene-editor/raycast.md](/src/editor/scene-editor/raycast.md).
- The scaling logic for gizmos: The actual scaling calculation is delegated to `GizmoScale` from [../gizmo-scale.md](/src/editor/viewport/gizmos/drag/gizmo-scale.md).

## How it works
### World to Screen Projection
1. Input a world point (`point: vec3`).
2. Transform the point into a clip space vector (`clip`) using `this.camera.viewMatrix` and then `this.camera.projectionMatrix`.
3. Check if the point is behind the camera (`clip[3] <= 1e-6`); if so, return `null`.
4. Convert the clip space coordinates to normalized device coordinates and scale them by `CanvasViewport.rendererWidth` and `CanvasViewport.rendererHeight` to produce a `ScreenPoint`.

### Screen Ray Generation
1. Input a pixel coordinate (`pixel: ScreenPoint`).
2. Call `Raycast.screenPointToRay(this.camera, pixel)` to get the ray direction and origin.

### Ray Intersection with Plane
1. Input a `ScreenPoint` (`pixel`), plane origin (`origin`), and plane normal (`normal`).
2. Generate the ray using `this.ray(pixel)`.
3. Calculate the intersection point using `Raycast.intersectRayWithPlane`.
4. Check if the hit point is within the camera's view depth using `this.inDepth(hit)`; if so, return the hit point.

### Ray Intersection with Line
1. Input a `ScreenPoint` (`pixel`), line origin (`origin`), and line axis (`axis`).
2. Generate the ray using `this.ray(pixel)`.
3. Calculate the parameter `t` for the intersection between the ray and the line defined by `origin` and `axis`.
4. If the denominator is non-zero, calculate the hit point using `vec3.scaleAndAdd`.
5. Check if the hit point is within the camera's view depth using `this.inDepth(hit)`; if so, return the hit point.

## Changing it
### Adjusting Screen Projection Math
1. Modify the calculation within `toScreen` if the coordinate system mapping needs adjustment.
2. Ensure that `CanvasViewport.rendererWidth` and `CanvasViewport.rendererHeight` are correctly updated in the rendering pipeline if they change.

### Modifying Gizmo Size Calculation
1. If the scaling logic needs to change, modify the call to `GizmoScale.onScreen` within `gizmoSize`.
2. Ensure the `Camera` object passed to `GizmoScale` reflects the current view state.

## Contracts & pitfalls
- The `toScreen` method assumes `CanvasViewport.rendererWidth` and `CanvasViewport.rendererHeight` are correctly set for the current rendering context.
- `inDepth` relies on `this.depth(point)` being accurate relative to `this.camera.farPlane`.
- `screenDirection` uses a hardcoded step size of `0.05` for calculating the movement; changing this requires updating the step in the calculation.
- The `onLine` method fails if the ray is parallel to the line being tested (`denominator < 1e-8`).

## Configuration
No configuration.
