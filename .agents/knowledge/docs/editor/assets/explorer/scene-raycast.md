# SceneRaycast (`src/editor/assets/explorer/scene-raycast.ts`)

This file implements raycasting logic to determine where an asset should be dropped in the 3D scene, checking against terrain and mesh geometry.

## Look here to
- determine the world coordinates where an asset should land after a drop event
- find the nearest surface hit by a ray originating from the camera/viewport
- implement raycasting against mesh geometry using Möller–Trumbore algorithm
- check if a ray intersects the bounding sphere of a mesh before checking triangles

## Not here
- The definition of `Scene` or `SceneEntity`: These are imported from `omega-game-engine`.
- Terrain raycasting implementation: The `TerrainBehaviour.raycast` method is called, but its internal logic is external.
- Mesh transformation details: The `model` matrix is used to transform world-space ray parameters into mesh space.

## How it works
### Finding the Drop Point
1. `SceneRaycast.dropPoint` is called with the scene, origin, and direction.
2. It first calls `SceneRaycast.scene` to check for any intersection with scene objects.
3. If `SceneRaycast.scene` returns a hit, that `DropPoint` is returned immediately.
4. If no hit occurs, it checks if the ray is pointing downwards (`direction[1] < -1e-4`).
5. If pointing down and within `GROUND_MAX`, it calculates the ground intersection point and returns it with `entity: null`.
6. Otherwise (ray pointing up or too far away), it returns a point `AIR_DISTANCE` along the ray with `entity: null`.

### Scene Intersection Check
1. `SceneRaycast.scene` iterates through every `SceneEntity` in `scene.objects`.
2. For each entity, it checks if it has a `TerrainBehaviour`. If so, it calls `terrain.raycast` and updates the best hit if closer than the current best.
3. If no terrain, it skips transient entities and checks for a `RendererBehaviour`.
4. If the entity has a renderer and mesh, it calls `SceneRaycast.mesh` to check the mesh geometry.
5. If the mesh hit distance (`t`) is less than the current best distance (`bestT`), the hit is recorded as the new best.
6. The function returns the `best` `DropPoint` found, or `null` if no entity was hit.

### Mesh Intersection Check
1. `SceneRaycast.mesh` inverts the entity's `modelMatrix` to transform the world-space ray origin (`origin`) and direction (`direction`) into mesh space (`o` and `d`).
2. It first checks if the ray intersects the mesh's bounding sphere using `SceneRaycast.hitsBounds`. If not, it returns `Infinity`.
3. It iterates over the mesh triangles (using indices or vertices if no indices exist).
4. For each triangle, it calls `SceneRaycast.triangle` to find the intersection distance (`t`).
5. It tracks the minimum positive `t` found, ensuring it does not exceed `maxT`.

### Triangle Intersection Check
1. `SceneRaycast.triangle` uses the Möller–Trumbore algorithm to find the intersection point between the ray (`o`, `d`) and the triangle defined by vertices `a`, `b`, and `c`.
2. It checks barycentric coordinates (`u` and `v`) to ensure the intersection lies within the triangle boundaries (0 <= u <= 1, 0 <= v <= 1, u + v <= 1).
3. It returns the distance `t` if valid and positive, or `Infinity` otherwise.

## Changing it
### Adjusting Ground Fallback Distance
1. Modify the `AIR_DISTANCE` constant at the top of the file to change the default distance when no scene object is hit.
2. If the ground fallback logic needs to change, modify the condition `direction[1] < -1e-4` within `SceneRaycast.dropPoint`.

### Changing Terrain Raycast Limit
1. Modify the hardcoded distance `5000` passed to `terrain.raycast` inside `SceneRaycast.scene`.

## Contracts & pitfalls
- The `SceneRaycast.mesh` function assumes that if `indices` is undefined, the vertices array contains sequential triangles (i.e., 3 vertices per triangle).
- The `SceneRaycast.triangle` function requires the ray origin `o` and direction `d` to be in mesh space, which is achieved by inverting the model matrix in `SceneRaycast.mesh`.
- The `SceneRaycast.triangle` function returns `Infinity` if the intersection distance `t` is less than or equal to `1e-6`, effectively ignoring intersections too close to the ray origin.
- The `SceneRaycast.scene` logic explicitly skips entities where `renderer instanceof SkyboxRenderer`.

## Configuration
No configuration.
