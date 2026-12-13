# Asset Drop Raycast (`src/editor/components/asset-explorer/drop-raycast.ts`)

This file provides the logic for determining where an asset should be placed in the 3D scene based on a raycast originating from the camera viewport.

## Look here to
- How to find the nearest surface hit by a raycast in the scene, including terrain and meshes.
- How to calculate the drop point when the ray misses all scene geometry.
- Where the raycasting logic for individual meshes is implemented (`raycastMesh`).
- How to modify the maximum distance considered for a mesh hit (`maxT` in `raycastMesh`).

## Not here
- The definition of the scene objects themselves; these are retrieved from the `Scene` object passed into `dropPoint`.
- The specific implementation details of `TerrainBehaviour` or `RendererBehaviour`, only their interface usage is present.
- The definition of `vec3` or `mat4` operations; these rely on `gl-matrix`.

## How it works
### Determining Drop Point
1. `dropPoint` is called with the `scene`, `origin`, and `direction`.
2. It first calls `raycastScene` to check for any geometry hit.
3. If `raycastScene` returns a hit, that `DropPoint` is returned immediately.
4. If no hit, it checks if the ray is pointing downwards (`direction[1] < -1e-4`).
5. If pointing down, it calculates the intersection distance `t` with the ground plane (assuming y=0) within `GROUND_MAX`. If valid, it returns a point on the ground with `entity: null`.
6. If not pointing down, or if the ground intersection is outside bounds, it returns a point `AIR_DISTANCE` along the ray with `entity: null`.

### Raycasting Scene Objects
1. `raycastScene` iterates over `scene.objects`.
2. For each entity, it checks if it has a `TerrainBehaviour`. If so, it calls `terrain.raycast` and updates the best hit if closer than `bestT`.
3. If not terrain, it checks if the entity is transient (skips if true).
4. It checks for `RendererBehaviour` and ensures the entity is not a `SkyboxRenderer` and has mesh data.
5. It calls `raycastMesh` for the mesh data, passing the current `bestT` as the maximum distance to prune checks.
6. It updates the best hit if `raycastMesh` returns a distance less than `bestT`.

### Raycasting a Mesh
1. `raycastMesh` inverts the `model` matrix to transform the ray origin and direction into the mesh's local space (`o` and `d`).
2. It checks if the ray intersects the mesh's bounding sphere using `hitsBounds`. If not, it returns `Infinity`.
3. It iterates over the mesh triangles (using indices or vertices if no indices exist).
4. For each triangle, it calls `rayTriangle` to find the intersection distance `t`.
5. It tracks the minimum positive `t` found, ensuring it is less than `maxT`.

### Ray-Triangle Intersection
1. `rayTriangle` implements Möller–Trumbore algorithm.
2. It calculates the determinant (`det`) of the system. If `det` is near zero, it returns `Infinity`.
3. It solves for barycentric coordinates $u$ and $v$. If $u < 0$, $u > 1$, or $v < 0$ or $u+v > 1$, it returns `Infinity`.
4. If valid, it calculates the distance $t$ and returns it only if $t > 1e-6$.

## Changing it
### Adjusting Ground Plane Behavior
1. Modify `GROUND_MAX` constant to change the maximum distance for ground placement when the ray is pointing down.
2. Modify `AIR_DISTANCE` constant to change the default distance when the ray misses geometry or points upwards.

### Changing Mesh Raycast Limits
1. Modify the `maxT` parameter passed to `raycastMesh` within `raycastScene` to change the maximum distance checked against scene objects.
2. Modify the `maxT` default value in `raycastMesh` signature to change the global maximum distance for mesh intersection tests.

## Contracts & pitfalls
- `raycastMesh` assumes that if `indices` is undefined, the vertices array is treated as a list of triangles (i.e., every three consecutive vertices form a triangle).
- `rayTriangle` requires the input vertices ($a, b, c$) to be arrays of 3-element vectors.
- The ground plane intersection in `dropPoint` assumes the ground is perfectly at $y=0$.
- `raycastMesh` relies on `hitsBounds` correctly calculating the bounding sphere from the vertices.

## Configuration
No configuration.
