# SceneIcons (`src/editor/viewport/scene-editor/scene-icons.ts`)

This file manages the rendering and interaction logic for visual icons overlaid on the Scene view, representing entities like lights, cameras, and audio sources.

## Look here to
- How do I find which `SceneEntity` is under the mouse cursor in the viewport?
- Where is the logic to draw the visual reach (frustum, cone, range) for a selected light or camera?
- How do I ensure only relevant entities (Lights, Cameras, Audio) get an icon drawn?
- What are the constants controlling icon size and hit detection radius?

## Not here
- The definition of the `SceneEntity` itself or its transformation properties.
- The implementation details of the `TerrainOverlay` rendering context setup ([editor/terrain/tools/terrain-overlay.md](/editor/terrain/tools/terrain-overlay.md)).
- The main application entry point or scene management ([main.md](/main.md)).

## How it works
### Updating Icons
1. `update(scene)` is called, which first clears existing icons.
2. It filters the scene's objects to find entities that implement `SceneIcons.has`.
3. If entities exist, `this.overlay.begin()` is called to start the drawing context.
4. The main camera's eye position (`eye`) is retrieved.
5. The mouse position is checked against all placed icons using `SceneIcons.at` to determine the `hover` entity.
6. If `this.selected` is set and is in the scene, `drawReach` is called to render its visual bounds.
7. All entities are projected into screen space via `placeAll`, resulting in `this.icons`.
8. The icons are sorted by distance from the eye (farthest first) to ensure correct layering.
9. Each icon is drawn using `drawIcon`, checking if it is selected or hovered.

### Drawing a Single Icon
1. `drawIcon` retrieves the screen coordinates (`x`, `y`) and applies scaling based on `hover` state.
2. It draws the base circle and stroke, adjusting line width based on selection state.
3. It translates and scales the context to draw the specific glyph: `Camera` uses `SceneIcons.cameraGlyph`, `Light` uses `SceneIcons.lightGlyph`, and others use `AudioIcons.drawGlyph`.

### Drawing Entity Reach
1. `drawReach` is called for the selected entity.
2. If the entity is a `Camera`, it calculates the view frustum corners using `SceneIcons.frustumCorners` and draws the lines/polygons.
3. If the entity is a `DirectionalLight`, it draws parallel rays based on the light's direction and distance to the eye.
4. If the entity is a `SpotLight`, it draws a cone shape defined by its range and cone angles.
5. If the entity is a `PointLight`, it draws multiple rings in world space, projected to screen space.
6. Audio entity reach is drawn last using `AudioIcons.reach`.

## Changing it
### Modifying Icon Hit Detection
1. Adjust `ICON_HIT_RADIUS` or `ICON_RADIUS` constants at the top of the file.
2. If the hit detection logic needs to change (e.g., using a different shape), modify the static method `SceneIcons.at`.

### Changing Icon Rendering Style
1. Modify the color constants (`SELECTED`, `LINE`, `REACH`, etc.) to change visual feedback colors.
2. To change the shape of a specific glyph (e.g., Camera), modify the static method `SceneIcons.cameraGlyph` or `SceneIcons.lightGlyph`.

### Altering Reach Visualization
1. To change how a `SpotLight` cone is drawn, modify the logic within `drawReach` where `entity instanceof SpotLight` is handled.
2. To change the projection method for world lines, modify the private `polyline` method, which relies on `this.overlay.project`.

## Contracts & pitfalls
- The `update` method relies on `Camera.mainCamera` being available to determine the `eye` position for distance calculations.
- `placeAll` assumes that the `TerrainOverlay`'s `project` method correctly maps world positions to screen coordinates within the viewport boundaries.
- The sorting in `update` relies on `SceneIcons.distance` correctly calculating the distance from the main camera's eye.
- The `drawReach` method assumes specific geometric properties for `DirectionalLight`, `SpotLight`, and `PointLight` (e.g., `range`, `coneAngles`, `direction`).

## Configuration
No configuration.
