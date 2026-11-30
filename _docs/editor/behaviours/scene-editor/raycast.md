## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| Raycast | [src/editor/behaviours/scene-editor/raycast.ts](/src/editor/behaviours/scene-editor/raycast.ts) |

This component provides mathematical utilities for performing raycasting operations within a 3D scene context. Its primary responsibility is to translate 2D screen coordinates into 3D world-space rays originating from a camera, and to calculate the intersection point between a ray and a defined plane.

This utility class functions as a core mathematical service layer within the scene editor. It relies on engine components like [Camera](/omega-game-engine/Camera.md) and viewport information from [CanvasViewport](/omega-game-engine/CanvasViewport.md) to correctly transform screen space inputs into navigable 3D vectors, fitting into the geometric calculation pipeline of the scene editor.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| Raycast.screenPointToRay | Static Method | Converts a 2D screen point into a normalized 3D ray direction vector originating from the camera's view. Takes the camera, game context (including WebGL), and an optional position object. |
| Raycast.intersectRayWithPlane | Static Method | Calculates the intersection point between a given ray (defined by origin and direction) and an infinite plane (defined by origin and normal). Returns the intersection point as a `vec3` or `null` if the ray is parallel to the plane. |

## 3. Implementation Details & Side Effects
- **Core Logic:** `screenPointToRay` uses inverse projection and inverse view matrices (derived from the camera) to transform normalized device coordinates (NDC) derived from the screen point back into world space, yielding the ray direction. `intersectRayWithPlane` uses the standard formula for ray-plane intersection, solving for the parameter $t$ where the ray intersects the plane.
- **Side Effects:** None.
- **Error Handling:** `intersectRayWithPlane` handles the case where the ray is parallel to the plane by checking if the dot product of the ray direction and plane normal is close to zero, returning `null` in that scenario.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix` (mat4, vec3, vec4)
- **Internal:** [Camera](/omega-game-engine/Camera.md), [CanvasViewport](/omega-game-engine/CanvasViewport.md), [Mouse](/omega-game-engine/Mouse.md)