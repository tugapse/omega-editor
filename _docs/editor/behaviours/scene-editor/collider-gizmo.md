## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ColliderGizmo | /editor/behaviours/scene-editor/collider-gizmo.ts |

This component is responsible for visualizing the collision shapes (colliders) of a selected entity and its descendants within the editor viewport. It draws wireframe representations of various collider types—boxes, spheres, capsules, and cylinders—using specific colors to distinguish between active, sensor, and inactive states.

The `ColliderGizmo` acts as a visualization service within the scene editing context. It relies on `TerrainOverlay` for rendering context management and projection, and it interacts with `ColliderBehaviour` instances attached to `SceneEntity` objects to gather the necessary geometric data for display.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ColliderGizmo` | Class | Manages the drawing and state of collider gizmos. Requires a `WebGL2RenderingContext` in its constructor. |
| `ColliderGizmo.setTarget(entity: SceneEntity \| null): void` | Method | Sets the root entity whose colliders should be visualized. |
| `ColliderGizmo.update(): void` | Method | Executes the drawing logic by collecting colliders and rendering their wireframes onto the viewport overlay. |
| `ColliderGizmo.destroy(): void` | Method | Cleans up the associated `TerrainOverlay` resources. |
| `shapeLines(shape: ColliderShape): Line[]` | Function | Generates the set of 3D line segments defining the wireframe geometry for a given `ColliderShape` type. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `update` method first calls `collect` to traverse the entity hierarchy starting from the target and gather all `ColliderBehaviour` instances. It then iterates over these colliders, transforms their local shape definitions using the parent's model matrix, projects the resulting 3D points onto the 2D viewport using `TerrainOverlay.project`, and draws the lines using `ctx.stroke()`. The `shapeLines` function uses a `switch` statement to generate specific geometric primitives (lines for boxes, circles for spheres/capsules/cylinders) based on the shape type.
- **Side Effects:** Mutates the state of the `TerrainOverlay` (calling `begin()` and `destroy()`) and draws directly to the provided `WebGL2RenderingContext`.
- **Error Handling:** If `this.target` is null or not part of the scene, `collect` returns an empty array, preventing drawing. If `this.overlay.begin()` returns falsy, the update process halts gracefully.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix`
- **Internal:** [omega-game-engine](/omega-game-engine.md), ./terrain-overlay.md