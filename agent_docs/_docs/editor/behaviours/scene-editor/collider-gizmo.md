## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ColliderGizmo | [src/editor/behaviours/scene-editor/collider-gizmo.ts](/src/editor/behaviours/scene-editor/collider-gizmo.ts) |

This component is responsible for visualizing the collision shapes of selected entities within the editor viewport. It renders wireframe representations of various collider types—boxes, spheres, capsules, and cylinders—over the scene geometry, differentiating between active, sensor, and inactive colliders using distinct colors.

The `ColliderGizmo` acts as a visualization service within the editor's scene interaction layer. It relies on `TerrainOverlay` to handle the 2D projection of 3D geometry onto the viewport and queries the scene graph via `collect()` to gather all relevant `ColliderBehaviour` instances attached to the target entity and its descendants, integrating closely with the entity management system defined in [omega-game-engine](/omega-game-engine.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| ColliderGizmo | Class | Manages the drawing and state of collision gizmos for a target entity. |
| ColliderGizmo.setTarget | Method | Sets the `SceneEntity` whose colliders should be visualized. |
| ColliderGizmo.update | Method | Executes the rendering logic by collecting colliders and drawing their wireframes onto the viewport overlay. |
| ColliderGizmo.destroy | Method | Cleans up resources associated with the internal `TerrainOverlay`. |
| shapeLines | Function | Generates an array of `Line` arrays representing the wireframe structure of a given `ColliderShape`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `update` method iterates through all collected `ColliderBehaviour` instances. For each collider, it transforms the local shape vertices (defined by `shapeLines`) into world space using the parent entity's model matrix. These world points are then projected onto the screen using `TerrainOverlay.project()`, and the resulting 2D points are drawn using `ctx.lineTo()` and `ctx.stroke()`. The `collect` method performs a depth-first traversal starting from the target entity to gather all relevant behaviours.
- **Side Effects:** Mutates the state of the internal `TerrainOverlay` (calling `begin()` and `end()` implicitly via the drawing process) and draws directly onto the WebGL context provided during construction.
- **Error Handling:** If `this.target` is null or the target entity is not part of the scene, `collect()` returns an empty array, preventing drawing. If `this.overlay.begin()` returns null, the update process halts gracefully.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix` (for `vec3`)
- **Internal:** [omega-game-engine](/omega-game-engine.md)
- **Internal:** ./terrain-overlay (as `TerrainOverlay`)