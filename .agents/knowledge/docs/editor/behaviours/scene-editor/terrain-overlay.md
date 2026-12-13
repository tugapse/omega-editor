# TerrainOverlay (`src/editor/behaviours/scene-editor/terrain-overlay.ts`)

This class manages a 2D canvas overlay drawn on top of the main scene viewport, used specifically for visualizing terrain tools like drag ramps and cave draft nodes.

## Look here to
- How to ensure the overlay canvas is correctly positioned and sized relative to the viewport.
- Where to find the projection logic for converting world points to screen pixels.
- How to globally stop and clean up all active terrain overlays.
- What to do when the viewport hosting the overlay is removed from the DOM.

## Not here
- The definition of the main camera used for projection: `Camera.mainCamera`.
- The definition of the viewport dimensions: `CanvasViewport.rendererWidth` and `CanvasViewport.rendererHeight`.
- The logic for the terrain tools themselves (e.g., ramp dragging).

## How it works
### Initializing and Starting a Frame
1. An instance of `TerrainOverlay` is created, adding itself to the static `TerrainOverlay.live` set.
2. `begin()` is called to start a frame. It first checks if the target element is connected to the DOM; if not, it calls `release()` and returns `null`.
3. If `this.canvas` is null, it is created, styled with `pointerEvents: 'none'`, and appended to `document.body`.
4. The canvas dimensions are set based on the viewport's bounding rectangle and `window.devicePixelRatio`.
5. The 2D context is obtained, and the canvas is cleared.
6. The transformation matrix (`this.viewProj`) is calculated by multiplying `Camera.mainCamera.projectionMatrix` and `Camera.mainCamera.viewMatrix`.
7. The context is configured using `ctx.setTransform` to scale drawing coordinates from renderer pixels to canvas pixels.
8. The context is returned for drawing operations.

### Projecting a World Point
1. The `project(p)` method takes a world point `p`.
2. It transforms the point using the stored `this.viewProj` matrix to get a clip-space vector `c`.
3. It checks if the resulting depth component (`c[3]`) is greater than 0.01; if not, it returns `null` (point is behind the camera).
4. If valid, it transforms the clip-space coordinates into screen pixel coordinates using `CanvasViewport.rendererWidth` and `CanvasViewport.rendererHeight`.

## Changing it
### Modifying Canvas Positioning or Sizing
1. Adjust the logic within `begin()` that reads `target.getBoundingClientRect()` to use different positioning logic.
2. Modify the device pixel ratio calculation (`Math.min(window.devicePixelRatio || 1, 2)`) if different scaling behavior is required.

### Changing Projection Behavior
1. Modify the calculation of `this.viewProj` inside `begin()` if a different camera or projection matrix needs to be used.
2. Adjust the depth check threshold (`0.01`) in `project(p)` to change what is considered "behind the camera."

## Contracts & pitfalls
- The overlay relies on `CanvasViewport.rendererWidth` and `CanvasViewport.rendererHeight` being correctly set by the engine before `begin()` is called.
- The `project` method assumes the input point `p` is in world space coordinates compatible with the camera matrices.
- `TerrainOverlay.live` must be correctly managed; failure to call `destroy()` or `release()` can lead to memory leaks or incorrect rendering when the viewport is destroyed.
- The canvas is always appended to `document.body` and relies on CSS positioning (`position: 'fixed'`) to overlay the viewport.

## Configuration
No configuration.
