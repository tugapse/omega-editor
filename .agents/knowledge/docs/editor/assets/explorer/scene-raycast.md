# SceneRaycast (`src/editor/assets/explorer/scene-raycast.ts`)

This file provides static methods for performing raycasting against the geometry within a scene, determining where an asset should be dropped in world space.

## Look here to
- How to find the nearest mesh or terrain surface when dropping an asset in the scene.
- What the default behavior is if the ray misses all scene geometry.
- How to implement custom raycasting against a specific mesh's vertices and indices.
- Where to check for terrain hits during a drop operation.

## Not here
- The definition of `Scene` or `SceneEntity`, which are assumed to be available from the engine context.
- The specific implementation details of `TerrainBehaviour.raycast`.
- The definition of `gl-matrix` types like `mat4` and `vec3`.

## How it works
### DropPoint calculation
1. `SceneRaycast.dropPoint` calls `SceneRaycast.scene` to check for any entity hit.
2. If `SceneRaycast.scene` returns a hit, that `DropPoint` is returned immediately.
3. If no hit is found, it checks if the ray is pointing downwards (`direction[1] < -1e-4`).
4. If pointing down, it calculates the intersection point (`t`) with the ground plane (assuming y=0) within the `GROUND_MAX` distance; if valid, it returns that point.
5. Otherwise (if not pointing down or ground is too far), it returns a point `AIR_DISTANCE` along the ray from the origin.

### Scene geometry intersection
1. `SceneRaycast.scene` iterates over all `scene.objects`.
2. For each entity, it first checks if it has a `TerrainBehaviour`; if so, it calls `terrain.raycast` and updates the best hit if closer than the current best.
3. It skips entities marked as `transient` or those without a `RendererBehaviour` or mesh data, or if the renderer is a `SkyboxRenderer` or `ParticleSystemBehaviour`.
4. For valid entities, it calls `SceneRaycast.mesh` to check against the mesh geometry, updating the best hit if closer than the current best.

### Mesh intersection
1. `SceneRaycast.mesh` inverts the entity's `model` matrix to transform the world-space ray origin and direction into mesh space.
2. It checks if the ray intersects the mesh's bounding box using `SceneRaycast.hitsBounds`.
3. If the bounds check passes, it iterates over all triangles defined by the mesh indices.
4. For each triangle, it calls `SceneRaycast.triangle` to find the intersection distance `t`.
5. It returns the smallest positive `t` found, or `Infinity` if no intersection is closer than `maxT`.

### Triangle intersection
1. `SceneRaycast.triangle` uses the Möller–Trumbore algorithm to calculate the intersection parameters (`u`, `v`, `t`) between the ray and the triangle plane.
2. It checks if `u` and `v` are within the valid barycentric coordinate range (0 to 1, and $u+v \le 1$).
3. It returns `t` only if $t > 1e-6$, otherwise returns `Infinity`.

## Changing it
### Adjusting ground drop distance
1. Modify the constant `GROUND_MAX` to change the maximum distance for ground intersection checks.
2. Modify the constant `AIR_DISTANCE` to change the default distance when no surface is hit.

### Changing which entities are raycasted
1. Modify the filtering logic inside `SceneRaycast.scene` to include or exclude specific types of entities (e.g., adding a check for a new behaviour type).
2. Modify the check `if (entity.transient) continue;` to change the criteria for skipping entities.

## Contracts & pitfalls
- The raycast assumes the input `direction` vector is a unit vector when calculating distance `t` in `SceneRaycast.mesh`.
- `SceneRaycast.mesh` relies on `mat4.invert` succeeding; failure results in `Infinity`.
- The triangle intersection check (`SceneRaycast.triangle`) requires $t > 1e-6$ to avoid self-intersection artifacts.
- The bounding box check (`hitsBounds`) uses a simplified bounding sphere derived from min/max vertex coordinates.

## Configuration
No configuration.
