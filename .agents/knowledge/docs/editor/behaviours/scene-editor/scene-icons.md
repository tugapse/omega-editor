## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| SceneIcons | [editor/behaviours/scene-editor/scene-icons.ts](/editor/behaviours/scene-editor/scene-icons.ts) |

This component is responsible for rendering visual indicators (icons) overlaid onto the scene view within the editor. Its primary function is to identify and display entities within the 3D scene—specifically lights and cameras—as 2D icons on the screen. It also handles the logic for determining which icon a mouse click intersects (`iconAt`) and drawing visual representations of the selected entity's influence, such as a camera's frustum or a light's range.

The `SceneIcons` class acts as a specialized overlay service within the editor's rendering pipeline. It integrates with the `TerrainOverlay` to project 3D world coordinates onto 2D screen space. It relies on identifying specific `SceneEntity` types, such as `Camera` and `Light`, to manage its state, fitting into the editor's presentation and interaction layer, separate from core scene manipulation logic found in components like [main.md](/main.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `PlacedIcon` | Interface | Defines the structure for an icon, containing the associated `SceneEntity`, and its screen coordinates (`x`, `y`). |
| `ICON_HIT_RADIUS` | Constant | Defines the maximum radius (in renderer pixels) for a click to successfully select an icon. |
| `iconAt` | Function | Finds the nearest `SceneEntity` within a specified radius of a given screen coordinate from a list of icons. |
| `hasSceneIcon` | Function | Checks if a given `SceneEntity` is a type of `Light` or `Camera`, making it eligible for icon rendering. |
| `frustumCorners` | Function | Calculates the four world-space corner points of a camera's view frustum at a specified distance. |
| `SceneIcons` | Class | Manages the rendering, updating, and interaction logic for all scene icons. |
| `SceneIcons.entityAt(x: number, y: number)` | Method | Returns the `SceneEntity` corresponding to the pixel coordinates $(x, y)$ if icons are currently shown. |
| `SceneIcons.update(scene: Scene \| null \| undefined)` | Method | Refreshes the list of icons based on the current scene state and handles drawing the icons and selected entity's reach. |
| `SceneIcons.clear()` | Method | Clears all tracked icons and hides the overlay. |
| `SceneIcons.destroy()` | Method | Cleans up resources held by the internal `TerrainOverlay`. |
| `lightColor` | Function | Calculates the RGB color string representation of a `Light` based on its color property. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `SceneIcons` class iterates over scene entities, projects their world positions to screen coordinates using `TerrainOverlay.project()`, and stores them as `PlacedIcon`s. The `update` method then sorts these icons by distance from the main camera's eye point to ensure correct drawing order (farthest first). Drawing logic distinguishes between `Camera`, `DirectionalLight`, `SpotLight`, and `PointLight` to render appropriate glyphs and reach indicators.
- **Side Effects:** The component interacts with the rendering context (`CanvasRenderingContext2D`) via `TerrainOverlay` to draw shapes, lines, and glyphs. It reads the state of the `Scene` object passed into `update`.
- **Error Handling:** The `update` method checks if `scene` is null/undefined and handles the absence of entities gracefully by hiding the overlay. The `iconAt` function uses a squared distance check (`d <= bestD`) to efficiently find the closest entity without calculating square roots.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix` (for `vec3`), `omega-game-engine` (for `Camera`, `Scene`, `Light`, etc.).
- **Internal:** [editor/behaviours/scene-editor/terrain-overlay.ts](/editor/behaviours/scene-editor/terrain-overlay.ts)
