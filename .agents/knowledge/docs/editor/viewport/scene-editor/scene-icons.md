# SceneIcons (`src/editor/viewport/scene-editor/scene-icons.ts`)

This file manages the rendering of visual icons representing various entities (lights, cameras, probes, etc.) overlaid on the 3D scene view within the editor viewport.

## Look here to
- How to determine if a specific screen coordinate (x, y) hits an icon in the scene.
- Where to find the logic for drawing the reach indicators (frustum, light cones, ranges) for selected entities.
- How to register which entity types (Camera, Light, AudioIcons, etc.) are eligible to display an icon.
- How to project world-space entity positions into screen-space coordinates for drawing.

## Not here
- The definition of the 3D scene entities themselves (e.g., `SceneEntity`, `Camera`).
- The logic for rendering the terrain overlay, which is handled by `TerrainOverlay` ([editor/terrain/tools/terrain-overlay.md](/editor/terrain/tools/terrain-overlay.md)).
- The specific glyph drawing logic for sub-components like audio or particle systems (e.g., `AudioIcons`).

## How it works
### Updating Icons
1. `update(scene)` is called, which first clears existing icons.
2. It filters the scene's objects to find entities that implement `SceneIcons.has`.
3. If entities exist, `this.overlay.begin()` is called to start the 2D drawing context.
4. `this.placeAll(entities)` projects all eligible entities into screen space, populating `this.icons`.
5. The mouse hover position is checked against the placed icons using `SceneIcons.at`.
6. If an entity is selected, `this.drawReach` is called to draw its visual indicators.
7. The icons are sorted by distance from the main camera's eye (farthest first) and then drawn using `this.drawIcon`.

### Querying Icon Location
1. `entityAt(x, y)` is called, which checks if icons are shown (`this.shown`).
2. If shown, it delegates the hit test to the static method `SceneIcons.at(this.icons, x, y)`.

### Drawing a Single Icon
1. `drawIcon` is called for each icon.
2. It determines if the icon is selected or hovered to set line/fill styles.
3. It draws a base circle/ring using `ctx.arc`.
4. It checks the entity type (`instanceof`) and calls the appropriate static drawing method (`SceneIcons.cameraGlyph`, `SceneIcons.lightGlyph`, or delegates to sub-icon modules).

### Drawing Entity Reach
1. `drawReach` is called when an entity is selected.
2. It checks the entity type:
    - If `Camera`, it calculates and draws the frustum corners using `SceneIcons.frustumCorners` and draws lines connecting them.
    - If `DirectionalLight`, it draws parallel rays originating from the entity position.
    - If `SpotLight`, it draws a conical ring and lines from the entity to points on the ring.
    - If `PointLight`, it draws multiple rings in orthogonal planes around the entity.
3. It iterates over reach data from sub-icon modules (`AudioIcons`, `ProbeIcons`, etc.) and draws them using `this.polyline`.

## Changing it
### Modifying Icon Hit Detection Radius
1. Change the constant `ICON_HIT_RADIUS` at the top of the file.
2. Verify that `SceneIcons.at` correctly uses this constant for distance checks.

### Changing Icon Drawing Style
1. Modify the color constants (`SELECTED`, `LINE`, `REACH`, etc.) or the drawing logic inside `drawIcon` and `SceneIcons.lightGlyph`.
2. Ensure that if styles change, the corresponding logic in `drawReach` (e.g., line thickness) is updated if necessary.

## Contracts & pitfalls
- The `update` method relies on `Camera.mainCamera` existing to calculate the eye position for distance sorting and reach drawing.
- Icon drawing order is strictly enforced by sorting icons by distance (farthest first) to ensure near icons render on top.
- The `polyline` method assumes that if a world point projection (`this.overlay.project(p)`) returns null, the segment should be treated as if the drawing started/ended there, which might clip lines unexpectedly.
- `SceneIcons.at` uses a squared distance check (`d <= bestD`) which is efficient but relies on the `ICON_HIT_RADIUS` being accurate for the intended hit detection.

## Configuration
No configuration.
