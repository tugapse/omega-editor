# SceneStatistics (`src/editor/scene/scene-statistics.ts`)

This file provides utility functions for calculating and compacting various performance and content statistics derived from a game scene object.

## Look here to
- How do I get the current count of entities, meshes, and triangles in a scene?
- Where is the logic to calculate scene statistics from a `Scene` object?
- How can I format a large numerical count (like triangle count) into a compact string (e.g., "2.5M")?
- What properties of an entity or its behaviours contribute to the `SceneStats`?

## Not here
- The definition of `Scene` or `Object` structure: these are imported from `omega-game-engine`.
- The specific implementation details of `RendererBehaviour` or `InstancedMeshRendererBehaviour`: these are imported from `omega-game-engine`.

## How it works
### Calculating Scene Statistics
1. Call `SceneStatistics.of(scene)` passing the target `Scene` object.
2. If `scene` is null or undefined, return a zeroed `SceneStats` object immediately.
3. Iterate over `scene.objects`. For each object `e`:
    a. Increment `allEntities`.
    b. If `e` is not transient, increment `entities`.
    c. If `e` is an instance of `Light`, increment `lights`.
    d. If `e` is active, iterate over its `behaviours`. For each behaviour `b`:
        i. Skip if `b` is inactive, not a `RendererBehaviour`, or if `b.drawPrimitiveType` is not `TRIANGLES`.
        ii. If `b.indexCount` is missing, skip.
        iii. Determine `copies`: use `b.instancesDrawn` if `b` is an `InstancedMeshRendererBehaviour`, otherwise use 1. Skip if `copies` is missing.
        iv. Increment `meshes`.
        v. Add `Math.floor(indices / 3) * copies` to `triangles`.
        vi. If `b` is an `InstancedMeshRendererBehaviour`, increment `instances` by `copies`.
        vii. If `b` is a `TerrainChunkRenderer`, increment `terrainChunks`.
4. Return the populated `SceneStats` object.

### Compacting a Number
1. Call `SceneStatistics.compact(n)` passing the number `n`.
2. If `n` is greater than or equal to 1,000,000 (1e6), format it as M (millions), using 0 decimal places if it's 10M or greater, otherwise 1 decimal place.
3. If `n` is greater than or equal to 10,000 (1e4), format it as k (thousands), using 0 decimal places if it's 100k or greater, otherwise 1 decimal place.
4. Otherwise, return the number as a string.

## Changing it
### Modifying how `entities` vs `allEntities` are counted
1. Locate the loop inside `SceneStatistics.of(scene)`.
2. Adjust the condition `if (!e.transient)` to change which entities are counted in `entities`.
3. Ensure that the logic for `allEntities++` remains at the start of the loop to maintain the total count baseline.

### Including new types of renderable objects in statistics
1. Add a new counter field to the `SceneStats` interface.
2. Update the initialization of the `out` object inside `SceneStatistics.of(scene)` to include the new counter initialized to 0.
3. Inside the behaviour loop in `SceneStatistics.of(scene)`, add logic to check for the new object type and increment the corresponding counter, similar to how `TerrainChunkRenderer` is handled.

## Contracts & pitfalls
- `SceneStatistics.of` assumes that `e.behaviours` exists on an entity `e` if `e` is not transient and active.
- The triangle count calculation relies on `b.indexCount` being a valid number and the assumption that triangles are represented by 3 indices.
- The `compact` function's decimal precision logic is sensitive: it uses `n >= 1e7` to decide between 0 and 1 decimal place for 'M' formatting.
- The statistics gathering is a "plain walk" and does not account for complex scene graph hierarchies beyond the direct `scene.objects` array.

## Configuration
No configuration.
