# SceneIcons (`src/editor/viewport/scene-editor/scene-icons.ts`)

This file manages the visual representation (icons and reach indicators) of various scene entities—like lights, cameras, and probes—drawn over the main scene view.

## Look here to
- How to check if a specific screen coordinate (x, y) hits any visible scene icon.
- Where to find the logic for drawing the reach indicators (frustum, light cones, etc.) for selected entities.
- How to determine which entities qualify to display an icon in the Scene view.
- What parameters control the visual size and selection state of the icons.

## Not here
- The definition or implementation of the `TerrainOverlay` itself ([editor/terrain/tools/terrain-overlay.md](/editor/terrain/tools/terrain-overlay.md)).
- The main application loop or scene initialization ([main.md](/main.md)).
- The specific glyph drawing logic for Audio or Probe icons (handled by imported modules).

## How it works
### Rendering Icons per Frame
1. `update(scene)` is called: It initializes `this.icons` to empty.
2. It filters `scene?.objects` to find entities satisfying `SceneIcons.has`.
3. If entities exist, it calls `this.overlay.begin()` to get the 2D context (`ctx`).
4. It calculates the mouse hover state using `SceneIcons.at` on the projected icons.
5. If `this.selected` is set and is in the scene, `this.drawReach` is called to draw visual indicators for that entity.
6. Entities are placed using `this.placeAll(entities)`, which projects world positions to screen space and populates `this.icons`.
7. The icons are sorted by distance from the main camera's eye (farthest first).
8. The sorted icons are iterated, and `this.drawIcon` is called for each, passing selection and hover states.

### Querying an Icon at Screen Position
1. `entityAt(x, y)` checks if `this.shown` is true.
2. If shown, it calls the static method `SceneIcons.at(this.icons, x, y)` to find the nearest entity within `ICON_HIT_RADIUS`.

### Drawing Reach Indicators
1. `drawReach(ctx, entity, eye)` is called for the selected entity.
2. Based on `entity` type (`Camera`, `DirectionalLight`, `SpotLight`, `PointLight`), specific drawing logic is executed:
    - For `Camera`, `SceneIcons.frustumCorners` calculates the view corners, and lines are drawn using `this.line` and `this.polyline`.
    - For `DirectionalLight`, rays are drawn based on the light's direction and transform vectors.
    - For `SpotLight` and `PointLight`, ring/cone shapes are constructed using `this.polyline` and lines are drawn from the entity position.
3. Reach indicators from `AudioIcons` and `ProbeIcons` are drawn last using `this.polyline`.

## Changing it
### Adjusting Icon Hit Detection Radius
1. Modify the constant `ICON_HIT_RADIUS` at the top of the file.
2. If the change affects performance, review the implementation of `SceneIcons.at` to ensure the squared distance check remains efficient.

### Changing Icon Drawing Appearance
1. Modify the color constants (`SELECTED`, `LINE`, `REACH`, etc.) or the `GLYPH_SCALE` constant.
2. If changing the glyph appearance for a specific type (e.g., `Camera`), modify the corresponding static drawing method (`SceneIcons.cameraGlyph`).

### Modifying Reach Indicator Geometry
1. To change how a `SpotLight` reach is drawn, modify the logic inside `drawReach` when `entity instanceof SpotLight`.
2. If the projection of the reach needs to be more robust against camera clipping, modify the `this.polyline` method to adjust its clipping logic.

## Contracts & pitfalls
- The `update` method relies on `Camera.mainCamera` existing and having a valid `transform.worldPosition` (`eye`) to correctly calculate reach indicators.
- `this.icons` must be fully populated by `placeAll` before `entityAt` or `drawReach` can function correctly in the same frame.
- The sorting in `update` (farthest first) ensures that icons drawn later appear on top of icons drawn earlier.
- `this.overlay.project` must return valid screen coordinates for icons to appear within the viewport boundaries defined by `CanvasViewport.rendererWidth` and `CanvasViewport.rendererHeight`.

## Configuration
No configuration.
