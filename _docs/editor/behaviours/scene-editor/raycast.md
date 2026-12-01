## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| Raycast | [src/editor/behaviours/scene-editor/raycast.ts](/src/editor/behaviours/scene-editor/raycast.ts) |

This component provides mathematical utilities for performing raycasting operations within the 3D scene environment. Its primary responsibility is to translate 2D screen coordinates into 3D world-space rays originating from the camera, and to calculate the precise intersection point between a given ray and an infinite plane.

This utility class functions as a core mathematical service layer within the scene editor. It relies on the `Camera` and `CanvasViewport` structures from the engine to perform coordinate transformations, fitting into the geometric calculation aspect of the scene editing workflow, separate from the rendering or input handling components like [Mouse](/omega-game-engine/Mouse.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `Raycast.screenPointToRay` | Static Method | Converts a 2D screen point (or default mouse position) into a normalized 3D ray direction vector originating from the camera's perspective. |
| `Raycast.intersectRayWithPlane` | Static Method | Calculates the intersection point between a ray (defined by origin and direction) and a plane (defined by origin and normal). Returns `null` if the ray is parallel to the plane. |

## 3. Implementation Details & Side Effects
- **Core Logic:** `screenPointToRay` uses inverse projection and inverse view matrices to transform clip-space coordinates derived from screen pixels back into world space, yielding the ray direction. `intersectRayWithPlane` uses the standard formula for ray-plane intersection, solving for the parameter $t$ where the ray intersects the plane.
- **Side Effects:** None.
- **Error Handling:** `intersectRayWithPlane` handles the case where the ray direction is parallel to the plane normal by checking if the dot product is close to zero, returning `null` in that scenario.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix` (mat4, vec3, vec4)
- **Internal:** [omega-game-engine/Camera.md](/omega-game-engine/Camera.md), [omega-game-engine/CanvasViewport.md](/omega-game-engine/CanvasViewport.md), [omega-game-engine/Mouse.md](/omega-game-engine/Mouse.md)