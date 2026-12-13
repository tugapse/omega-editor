# SceneIcons (`src/editor/behaviours/scene-editor/scene-icons.ts`)

This file manages the rendering and interaction logic for visual icons overlaid on the Scene view, specifically for lights and cameras.

## Look here to
- How to determine if a specific `SceneEntity` (like a light or camera) should display an icon in the Scene view?
- How to calculate the world-space corners of a camera's view frustum for visualization?
- How to check if a mouse click intersects with any rendered scene icon?
- How to draw the visual representation (reach/frustum) of a selected light or camera?
- How to update the icons displayed based on the current `Scene` state?

## Not here
- The definition of `SceneEntity` or its properties: defined in `omega-game-engine`.
- The rendering context setup or viewport dimensions: accessed via `CanvasViewport`.
- The logic for projecting world coordinates to screen pixels: handled by `TerrainOverlay`.

## How it works
### Updating Icons
1. `SceneIcons.update(scene)` is called, which first clears previous icons.
2. It filters `scene?.objects` using `hasSceneIcon` to find relevant entities.
3. If entities exist, `this.overlay.begin()` is called to start drawing context.
4. The current mouse position is used with `iconAt(this.placeAll(entities), ...)` to determine the `hover` entity.
5. If `this.selected` is set and is in the current scene, `drawReach` is called to draw its visual indicators.
6. All entities are placed into `this.icons` via `placeAll`, and then sorted by distance from the main camera's eye.
7. The sorted icons are iterated over, and `drawIcon` is called for each, checking if it is selected or hovered.

### Drawing Reach Indicators
1. `SceneIcons.drawReach` is called when an entity is selected.
2. If the entity is a `Camera`, `frustumCorners` is used to calculate view corners, and these are drawn as lines/polylines in the viewport.
3. If the entity is a `DirectionalLight`, rays are drawn from the entity's position in directions derived from its transform and direction.
4. If the entity is a `SpotLight`, a cone shape is drawn using a series of points generated based on its range and cone angles.
5. If the entity is a `PointLight`, three orthogonal rings are drawn around the entity's position up to its range.

## Changing it
### Modifying Icon Hit Detection
1. Adjust `ICON_HIT_RADIUS` or `ICON_RADIUS` constants.
2. If the collision logic needs to change, modify the `iconAt` function.

### Changing Icon Appearance
1. Modify the color constants (`SELECTED`, `LINE`, `FRUSTUM`) or the drawing logic within `drawIcon`.
2. If the glyph drawing logic needs updating, modify `drawCameraGlyph` or `drawLightGlyph`.

### Altering Reach Visualization
1. To change how a light's reach is drawn, modify the logic inside `drawReach` for `DirectionalLight`, `SpotLight`, or `PointLight`.
2. To change the camera frustum visualization, modify the logic within `drawReach` for `Camera`, potentially adjusting the `far` plane calculation or the `frustumCorners` call.

## Contracts & pitfalls
- `iconAt` assumes the input `icons` array contains entities whose screen positions are accurate relative to the viewport.
- `SceneIcons.update` relies on `Camera.mainCamera` existing to determine the eye position for distance sorting.
- The `drawReach` method relies on `TerrainOverlay.project` correctly mapping world positions to screen coordinates for polyline drawing.
- The `frustumCorners` function assumes standard camera orientation (forward along Z, up along Y) relative to the camera's transform vectors.

## Configuration
No configuration.
