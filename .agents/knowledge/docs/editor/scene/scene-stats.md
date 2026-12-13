# SceneStats (`src/editor/scene/scene-stats.ts`)

This file calculates and provides a snapshot of various performance metrics related to the contents of a scene, such as entity counts, mesh draw calls, and triangle counts.

## Look here to
- determine the total number of entities present in a scene.
- find the count of active lights within a scene.
- calculate the total number of triangles drawn by renderers in a scene.
- see how to format large numerical counts for display in a stats panel.

## Not here
- The definition of what constitutes a `Scene` or `Light` object, which comes from `omega-game-engine`.
- The logic for rendering or culling geometry, which is handled by `RendererBehaviour` implementations.

## How it works
### Calculating Scene Statistics
1. Initialize `SceneStats` object to zero values.
2. Check if the input `scene` is null or undefined; if so, return the zeroed stats.
3. Iterate over every object (`e`) in `scene.objects`.
4. Increment `allEntities` for every object.
5. If the object is not transient, increment `entities`.
6. If the object is an instance of `Light`, increment `lights`.
7. If the object is active, iterate over its behaviors (`b`).
8. If a behavior is inactive, not a `RendererBehaviour`, or its `drawPrimitiveType` is not `TRIANGLES` (0x0004), skip it.
9. If the behavior has no `indexCount`, skip it.
10. Determine the number of copies: use `b.instancesDrawn` if `b` is an `InstancedMeshRendererBehaviour`, otherwise use 1. If copies is zero, skip.
11. Increment `meshes`.
12. Add `Math.floor(indices / 3) * copies` to `triangles`.
13. If `b` is an `InstancedMeshRendererBehaviour`, increment `instances` by `copies`.
14. If `b` is an instance of `TerrainChunkRenderer`, increment `terrainChunks`.
15. Return the populated `SceneStats` object.

### Compacting a Count
1. If the input number `n` is greater than or equal to 1,000,000, return a string formatted in Millions (M), showing 0 or 1 decimal place based on whether it's >= 10M.
2. If `n` is greater than or equal to 10,000, return a string formatted in Thousands (k), showing 0 or 1 decimal place based on whether it's >= 100k.
3. Otherwise, return the number `n` as a string.

## Changing it
### Adjusting what is counted as an "Entity"
1. Modify the check `if (!e.transient)` within `sceneStats` to include or exclude specific object types.
2. Ensure that any change to entity definition is reflected in the `SceneStats` interface structure if a new metric is required.

### Changing the Triangle Calculation Basis
1. Modify the logic inside the behavior loop in `sceneStats` that calculates `out.triangles`.
2. If the calculation needs to account for different LOD levels, update the formula involving `indices` and `copies`.

## Contracts & pitfalls
- The `sceneStats` function relies on `scene.objects` being present and iterable. If `scene.objects` is null/undefined, the function gracefully returns zeroed stats.
- The calculation of `triangles` assumes that `b.indexCount` represents the total number of indices for the geometry being drawn.
- The `compactCount` function uses specific thresholds (1e6, 1e4) for formatting; changing these will alter the displayed magnitude labels (M/k).

## Configuration
No configuration.
