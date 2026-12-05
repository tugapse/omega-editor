## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| DropRaycast | [editor/components/asset-explorer/drop-raycast.ts](/editor/components/asset-explorer/drop-raycast.ts) |

This component is responsible for determining the precise world coordinates where a user-dropped asset should be placed within the 3D scene. It achieves this by performing raycasting operations against the scene geometry, allowing for placement either on a specific surface or at a calculated distance in front of the camera if no surface is hit.

It functions as a core utility service within the application's interaction layer. It interfaces with the scene graph to query collision information, specifically utilizing components like [TerrainBehaviour](/editor/components/asset-explorer/drop-raycast.md) and [RendererBehaviour](/editor/components/asset-explorer/drop-raycast.md) attached to scene entities to find the nearest intersection point.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `DropPoint` | Interface | Defines the result of a raycast: the world point of impact and the entity it hit (or null). |
| `dropPoint` | Function | Calculates the drop point by raycasting the scene. If no hit occurs, it defaults to placing the asset on the ground or a fixed distance in front of the camera. |
| `raycastScene` | Function | Iterates through all scene objects, checking for intersections with terrain or meshes, and returns the nearest valid `DropPoint`. |
| `raycastMesh` | Function | Performs ray-mesh intersection testing by transforming the ray into model space and checking against the mesh's bounding volume and triangles. |
| `rayTriangle` | Function | Implements the Möller–Trumbore algorithm to find the intersection distance of a ray with a single triangle. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `dropPoint` function first attempts a scene-wide raycast via `raycastScene`. If that fails, it checks if the ray is pointing downwards (negative Y direction). If so, it calculates the intersection with the ground plane (Y=0) within a defined range (`GROUND_MAX`). If the ray is not pointing downwards or the ground is too far, it defaults to a fixed distance (`AIR_DISTANCE`) along the ray. `raycastScene` iterates over scene entities, calling specialized raycasting methods for terrains or meshes. `raycastMesh` transforms the ray into the mesh's local space using the inverse model matrix before testing against the mesh's bounding box and individual triangles using `rayTriangle`.
- **Side Effects:** None. The functions are purely computational, relying on input parameters (`Scene`, `vec3`, `mat4`) and returning calculated values.
- **Error Handling:** `raycastMesh` handles potential matrix inversion failures by returning `Infinity`. `rayTriangle` returns `Infinity` if the determinant is near zero (indicating parallel or degenerate geometry) or if the barycentric coordinates fall outside the valid triangle region.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix` (for `mat4`, `vec3`)
- **Internal:** [omega-game-engine](/editor/components/asset-explorer/drop-raycast.md)
