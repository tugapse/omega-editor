## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **drop-raycast** | [src/editor/components/asset-explorer/drop-raycast.ts](/src/editor/components/asset-explorer/drop-raycast.ts) |

This component provides the core logic for determining where an asset should be placed in the 3D scene when dropped by the user. It calculates a precise `DropPoint` by performing raycasting against the scene geometry, prioritizing hits on meshes or terrains. If no geometry is hit, it calculates a fallback position either on the ground plane or a fixed distance in front of the camera along the ray.

This utility functions as a geometric service layer within the editor's interaction pipeline. It relies heavily on the `Scene` object provided by the [omega-game-engine](/omega-game-engine.md) to query its contents, specifically iterating over `SceneEntity` objects to check for `TerrainBehaviour` or `RendererBehaviour`.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `DropPoint` | Interface | Defines the result of a drop operation, containing the world `point` and the `entity` the ray intersected, or `null`. |
| `dropPoint` | Function | Calculates the final drop location for an asset given the scene, ray origin, and ray direction. |
| `raycastScene` | Function | Iterates through all scene objects to find the nearest intersection point with any terrain or mesh. |
| `raycastMesh` | Function | Performs ray-triangle intersection testing against the vertices and indices of a specific mesh, accounting for model transformation. |
| `rayTriangle` | Function | Implements the Möller–Trumbore algorithm to find the intersection distance ($t$) between a ray and a single triangle. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The system first attempts to find the nearest intersection using `raycastScene`, which checks terrains via `TerrainBehaviour.raycast` and meshes via `raycastMesh`. If no hit occurs, `dropPoint` checks if the ray is pointing downwards (`direction[1] < -1e-4`) to calculate a ground intersection ($y=0$). If still no hit, it defaults to a fixed distance (`AIR_DISTANCE`) along the ray. `raycastMesh` transforms the ray into model space using the inverse of the entity's model matrix before testing against the mesh's bounding box and triangles.
- **Side Effects:** None. The functions are purely computational, operating on input geometry data and scene state without external I/O.
- **Error Handling:** `raycastMesh` handles matrix inversion failure by returning `Infinity`. `rayTriangle` returns `Infinity` if the determinant is near zero (parallel/degenerate triangle) or if the barycentric coordinates ($u, v$) fall outside the valid triangle area, or if the intersection distance $t$ is too small.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix` (for `mat4`, `vec3`).
- **Internal:** [omega-game-engine](/omega-game-engine.md)