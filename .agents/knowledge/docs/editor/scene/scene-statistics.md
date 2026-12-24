# SceneStatistics (`src/editor/scene/scene-statistics.ts`)

This file provides utility functions for gathering and compacting statistics about the contents of a game scene, such as the number of entities, meshes, triangles, and lights present.

## Look here to
- How do I get a snapshot of the current scene's performance metrics?
- Where is the logic to count entities, meshes, and triangles in a scene?
- How can I format a raw count (like 12000) into a compact string (like "12k")?
- What data structure holds the detailed scene statistics?

## Not here
- The definition of `Light` or `RendererBehaviour`: these are imported from `omega-game-engine`.
- The structure of `Scene` or `TerrainChunkRenderer`: these are imported from `omega-game-engine`.
- The logic for rendering or culling: this file reads stats from `scene.renderPipeline?.stats?.groups`.

## How it works
### Calculating Scene Statistics
1. Call `SceneStatistics.of(scene)` passing the target `Scene` object.
2. If `scene` is null or undefined, return a zeroed `SceneStats` object immediately.
3. Initialize `out` with zeroed metrics and populate `out.drawn` from `scene.renderPipeline?.stats?.groups`.
4. Iterate over `scene.objects` (the scene's entities).
5. For each entity `e`:
    a. Increment `out.allEntities`.
    b. If `e` is not transient, increment `out.entities`.
    c. If `e` is an instance of `Light`, increment `out.lights`.
    d. If the entity is active, iterate over its `behaviours`.
    e. For each behaviour `b`:
        i. Skip if inactive, not a `RendererBehaviour`, or if `b.drawPrimitiveType` is not `TRIANGLES`.
        ii. If `b.indexCount` is missing, skip.
        iii. Determine `copies`: use `b.instancesDrawn` if `b` is an `InstancedMeshRendererBehaviour`, otherwise use 1. Skip if `copies` is falsy.
        iv. Increment `out.meshes`.
        v. Add `Math.floor(indices / 3) * copies` to `out.triangles`.
        vi. If `b` is an `InstancedMeshRendererBehaviour`, increment `out.instances` by `copies`.
        vii. If `b` is a `TerrainChunkRenderer`, increment `out.terrainChunks`.
6. Return the populated `out` object.

### Compacting a Number
1. Call `SceneStatistics.compact(n)` passing the raw number `n`.
2. If `n` is greater than or equal to 1 million (`1e6`), return the value divided by 1 million, formatted to one decimal place unless it is 10 million or greater (in which case, zero decimals).
3. If `n` is greater than or equal to 10 thousand (`1e4`), return the value divided by 1000, formatted to one decimal place unless it is 100 thousand or greater (in which case, zero decimals).
4. Otherwise, return the number as a string.

## Changing it
### Modifying Entity Inclusion Logic
1. Locate the loop over `scene.objects` within `SceneStatistics.of`.
2. Adjust the condition `if (!e.transient)` to change whether entities marked as transient are counted in `out.entities`.
3. If changing this affects how entities are tracked elsewhere, review the usage context for `SceneStats`.

### Changing Triangle Calculation Basis
1. Modify the calculation `out.triangles += Math.floor(indices / 3) * copies;` inside the behaviour loop in `SceneStatistics.of`.
2. Ensure that the logic for determining `copies` (checking for `InstancedMeshRendererBehaviour` and `b.instancesDrawn`) remains consistent with the desired counting method.

## Contracts & pitfalls
- The calculation in `SceneStatistics.of` relies on `scene.objects` being the authoritative list of entities to inspect.
- The triangle count relies on `b.indexCount` being present and divisible by 3 for correct geometric representation.
- The `drawn` array is populated from `scene.renderPipeline?.stats?.groups`, meaning its contents reflect the *last frame's* culling results, not the current state being analyzed.
- The `compact` function uses specific thresholds (1e6, 1e4) and formatting rules (toFixed(1) vs toFixed(0)) which must be respected if changing the output format.

## Configuration
No configuration.
