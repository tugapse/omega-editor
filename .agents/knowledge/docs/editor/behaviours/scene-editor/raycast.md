## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **Raycast** | [editor/behaviours/scene-editor/raycast.ts](/editor/behaviours/scene-editor/raycast.ts) |

This component provides static utility methods for performing raycasting operations within the 3D scene environment. Its primary responsibility is to convert 2D screen coordinates into a 3D ray originating from the camera, and subsequently to calculate the intersection point of that ray with a defined plane.

This class serves as a low-level geometric utility within the scene editing subsystem. It relies on core engine components like `Camera` and `CanvasViewport` to establish the necessary coordinate transformations, fitting into the rendering and interaction layer that drives user input within the [editor/behaviours/scene-editor/raycast.md](/editor/behaviours/scene-editor/raycast.md) context.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `Raycast.screenPointToRay` | Function | Converts a 2D screen point into a normalized 3D ray direction vector originating from the camera. Takes the camera, game context, and optional screen position. |
| `Raycast.intersectRayWithPlane` | Function | Calculates the intersection point between a ray (defined by origin and direction) and a plane (defined by origin and normal). Returns the intersection point or null if parallel. |

## 3. Implementation Details & Side Effects
- **Core Logic:** `screenPointToRay` performs a series of matrix inversions (projection and view matrices) to transform clip-space coordinates derived from the 2D screen point back into world coordinates, yielding the ray direction. `intersectRayWithPlane` uses the standard formula for line-plane intersection, solving for the parameter $t$ where the ray intersects the plane.
- **Side Effects:** None. The methods operate purely on input parameters and mathematical transformations.
- **Error Handling:** `intersectRayWithPlane` explicitly checks if the denominator (dot product of ray direction and plane normal) is close to zero. If it is, the ray is parallel to the plane, and the function returns `null`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix` (for `mat4`, `vec3`, `vec4`), `omega-game-engine` (for `Camera`, `CanvasViewport`, `Mouse`).
- **Internal:** None.
