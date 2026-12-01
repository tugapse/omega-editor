## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| SceneIcons | /editor/behaviours/scene-editor/scene-icons.ts |

This component is responsible for rendering visual indicators (icons) within the Scene Editor view. Its primary function is to project 3D entities—specifically `Camera` and `Light` types—onto the 2D screen space to allow users to identify and interact with them. It manages the placement, drawing, and selection state of these icons, including displaying visual representations of a selected entity's reach (like a camera frustum or light cone).

Architecturally, `SceneIcons` acts as a specialized rendering overlay service within the Scene Editor. It relies on the `TerrainOverlay` for 2D projection onto the viewport and utilizes functions like `iconAt` to handle user input detection against the projected icons. It integrates with core engine types such as `Scene`, `Camera`, and various `Light` implementations from `omega-game-engine`.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `PlacedIcon` | Interface | Defines the structure for an icon, containing the associated `SceneEntity` and its screen coordinates (`x`, `y`). |
| `ICON_HIT_RADIUS` | Constant | Defines the radius in renderer pixels required for a click to successfully select an icon. |
| `iconAt` | Function | Finds the `SceneEntity` closest to the given screen coordinates (`x`, `y`) among a list of icons, within a specified radius. |
| `hasSceneIcon` | Function | Checks if a given `SceneEntity` is either a `Light` or a `Camera`, determining if it should receive an icon. |
| `frustumCorners` | Function | Calculates the four world-space corner points of a camera's view frustum at a specified distance, given the camera's properties. |
| `SceneIcons` | Class | Manages the lifecycle and rendering of all scene icons. It handles updating icon positions based on the current `Scene` and drawing the selected entity's reach. |
| `SceneIcons.entityAt(x, y)` | Method | Returns the `SceneEntity` located at the viewport pixel coordinates (`x`, `y`) if the icons are currently being shown. |
| `SceneIcons.update(scene)` | Method | Recalculates and draws the icons for the current `scene`. It handles the transition of the icon display state. |
| `SceneIcons.clear()` | Method | Clears all stored icons and hides the icon overlay. |
| `SceneIcons.destroy()` | Method | Cleans up resources associated with the `TerrainOverlay`. |
| `lightColor` | Function | Calculates a representative color string for a `Light` based on its color properties, useful for glyph drawing. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `SceneIcons` class iterates through all entities matching `hasSceneIcon` to generate `PlacedIcon` instances via `placeAll`, which projects world positions to screen coordinates using `TerrainOverlay`. The `update` method then sorts these icons by distance from the main camera's eye point. Drawing logic (`drawIcon`) applies visual styling based on selection and hover states, while `drawReach` implements complex geometric calculations (frustum projection, light ray tracing) to visualize the selected entity's influence.
- **Side Effects:** Mutates the internal state (`this.icons`, `this.shown`, `this.selected`). It interacts with the `TerrainOverlay` to perform 2D projections and drawing operations onto the underlying rendering context (`CanvasRenderingContext2D`).
- **Error Handling:** The `update` method handles cases where `scene` is `null` or `undefined` by clearing icons and setting `this.shown` to false. The `placeAll` method filters out entities whose projected screen coordinates fall outside the visible viewport boundaries.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix` (for `vec3` operations).
- **Internal:** [omega-game-engine](/omega-game-engine.md) (Provides `Camera`, `Light`, `Scene`, etc.).