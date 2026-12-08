## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ColliderGizmo | /editor/behaviours/scene-editor/collider-gizmo.ts |

This component is responsible for visualizing the collision shapes of entities within the scene editor viewport. It draws wireframes representing the bounding volumes (boxes, spheres, capsules, cylinders) of selected entities and their descendants, allowing developers to visually inspect the physics setup. It distinguishes between active, sensor, and default colliders using different colors.

It functions as a visualization utility layer, integrating with the rendering context provided by the editor. It relies on the `TerrainOverlay` to handle the projection of 3D collider geometry onto the 2D viewport, providing a visual overlay over the main scene rendering managed by components like [ColliderBehaviour](/editor/behaviours/scene-editor/collider-gizmo.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ColliderGizmo` | Class | Manages the drawing and updating of collider gizmos for a target entity. |
| `ColliderGizmo.setTarget()` | Method | Sets the `SceneEntity` whose colliders should be visualized. |
| `ColliderGizmo.update()` | Method | Triggers the drawing process, collecting and rendering all relevant colliders. |
| `ColliderGizmo.destroy()` | Method | Cleans up resources associated with the gizmo, specifically the `TerrainOverlay`. |
| `shapeLines()` | Function | Calculates the wireframe lines for a given `ColliderShape` based on its type. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `update` method first collects all `ColliderBehaviour` instances associated with the target entity and its children via a recursive traversal (`collect`). It then iterates over these colliders, transforms their local shape coordinates into world space using the entity's model matrix, and projects these 3D points onto the 2D screen using the `TerrainOverlay`. The `shapeLines` function uses a `switch` statement to generate specific line segments (e.g., for a box, it generates 12 edges; for a sphere, it generates three great circles).
- **Side Effects:** Interacts with the rendering system via `TerrainOverlay` to draw lines onto the viewport context. It reads transformation data from `SceneEntity` objects.
- **Error Handling:** If `collect()` returns no colliders, the overlay drawing is stopped. The `update` method checks if the `TerrainOverlay.begin()` call returns a valid context before proceeding with drawing.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix`
- **Internal:** [omega-game-engine](/editor/behaviours/scene-editor/collider-gizmo.md) (via `ColliderBehaviour`, `ColliderShape`, `SceneEntity`)
- **Internal:** ./terrain-overlay (via `TerrainOverlay`)
