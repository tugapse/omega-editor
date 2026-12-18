# TerrainOverlay (`editor/terrain/tools/terrain-overlay.ts`)

This class manages a 2D canvas overlay drawn on top of the main scene viewport, used for visualizing terrain tools like drag ramps or cave drafts, while allowing mouse interaction to pass through.

## Look here to
- How to ensure the overlay canvas correctly matches the viewport dimensions and device pixel ratio (DPR).
- Where to find the `viewProj` matrix used for projecting world points onto the screen.
- How to programmatically remove all active `TerrainOverlay` instances when the code view is opened.
- How to project a world point into the renderer's pixel coordinates using `project()`.

## Not here
- The definition of the main camera used for projection: `Camera.mainCamera`.
- The structure of the viewport dimensions: `CanvasViewport.rendererWidth` and `CanvasViewport.rendererHeight`.
- The mechanism for adding or removing overlays from the global set: `TerrainOverlay.live`.

## How it works
### Initializing and Starting a Frame
1. An instance is created, adding itself to `TerrainOverlay.live`.
2. `begin()` is called: It checks if the associated viewport is still connected; if not, it calls `release()` and returns `null`.
3. If the canvas is null, it creates a fixed-position canvas, appends it to `document.body`, and gets the 2D context.
4. It calculates the canvas size based on the viewport's bounding rectangle and device pixel ratio (`dpr`).
5. It sets the canvas styles to match the viewport's position and size.
6. It sets the canvas drawing transform based on the ratio between renderer pixels and canvas pixels.
7. It clears the canvas context.
8. It retrieves `Camera.mainCamera` and calculates `this.viewProj` by multiplying the camera's projection and view matrices.
9. It returns the 2D context for drawing.

### Projecting a World Point
1. The `project(p)` method takes a world point `p`.
2. It transforms the point using `this.viewProj` via `vec4.transformMat4`.
3. It checks if the resulting point's $w$ component is greater than $0.01$ (to filter points behind the camera).
4. If valid, it transforms the resulting coordinates into screen pixel coordinates based on `CanvasViewport` dimensions.

## Changing it
### Modifying Canvas Sizing Logic
1. Update the calculation of `dpr` in `begin()` if a different device pixel ratio fallback is required.
2. Modify the logic in `begin()` to change how `this.canvas` is appended to the DOM (e.g., changing `document.body.appendChild(this.canvas)`).
3. Ensure that any changes to canvas sizing are reflected in the `pixelScale` getter if it relies on the canvas dimensions.

### Altering Projection Behavior
1. Modify the threshold check (`c[3] <= 0.01`) within `project()` to change the depth cutoff for visible points.
2. Adjust the coordinate transformation logic within `project()` if the desired output coordinate system differs from the current screen pixel mapping.

## Contracts & pitfalls
- The `TerrainOverlay` relies on the associated `WebGL2RenderingContext` being valid and correctly linked to a visible viewport.
- `begin()` must be called every frame to ensure the overlay is correctly positioned and sized relative to the viewport.
- The `viewProj` matrix must be updated by `begin()` before any call to `project()` is made.
- The `pixelScale` getter assumes `CanvasViewport.rendererWidth` and `CanvasViewport.rendererHeight` are correctly set by the engine.

## Configuration
No configuration.
