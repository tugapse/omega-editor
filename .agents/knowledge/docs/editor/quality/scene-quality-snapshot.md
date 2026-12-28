# SceneQualitySnapshot (`src/editor/quality/scene-quality-snapshot.ts`)

This class captures and allows the restoration of a scene's specific rendering quality settings, including pipeline parameters, terrain configurations, grass settings, and vegetation properties.

## Look here to
- How to capture the current state of a scene's quality settings for later rollback.
- Where to find the logic for merging new quality settings into an existing snapshot.
- How to apply the saved quality settings back onto a live scene object.

## Not here
- The definition of `SceneQualityKey`: found in [./quality-model.md](/src/editor/quality/quality-model.md).
- The core logic for reading scene parts: handled by `SceneQualityEditor.terrainParts(scene)`.
- The mechanism for writing settings back: handled by `SceneQualityEditor.write(this.scene, k as SceneQualityKey, v as number | boolean)`.

## How it works
### Initializing Snapshot
1. A `SceneQualitySnapshot` is constructed with a `Scene` instance.
2. `SceneQualityEditor.terrainParts(scene)` is called to extract terrain data.
3. `scene.renderPipeline` is accessed to extract pipeline quality settings (`pipelineQuality()`, `targetFrameRate.value`, `antiAliasing`).
4. The constructor maps the extracted terrains, grass, and trees into internal arrays storing the component, its current state values, and relevant flags.

### Extending Snapshot
1. A new `SceneQualitySnapshot` (`now`) is created from the same scene.
2. The `extend()` method uses a generic `add` helper to merge the terrains, grass, and trees from `now` into the current snapshot's arrays, only adding elements whose primary component (`e[0]`) is not already present in the current snapshot.

### Restoring Snapshot
1. The `restore()` method iterates over the stored `pipeline` settings and calls `SceneQualityEditor.write()` for each key/value pair on the scene.
2. It then iterates over `terrains`, applying the stored `lodBias` and `triplanar` state to the terrain components and calling `t.applyLod()`.
3. It iterates over `grass`, setting the stored `radius` and `density` on the grass components.
4. It iterates over `trees`, setting the stored `density` and `castShadows` on the vegetation components.

## Changing it
### Modifying how pipeline quality is captured
1. Modify the logic within the `constructor` where `this.pipeline` is initialized, specifically altering how `settings.pipelineQuality()` or `settings.targetFrameRate.value` are accessed.
2. Ensure that any changes to the structure of `settings` are reflected in the type definitions used by `SceneQualityEditor.terrainParts` or the `Scene` object itself.

### Changing the merging logic in `extend()`
1. Modify the generic `add` function inside `extend()` to change how uniqueness is determined (currently based on `e[0]`).
2. If the uniqueness check needs to change, ensure that the structure of the elements being passed to `add` (i.e., `this.terrains`, `now.terrains`) remains consistent with the expected input type `T`.

## Contracts & pitfalls
- The `constructor` relies on `SceneQualityEditor.terrainParts(scene)` returning arrays structured exactly as expected: `[TerrainBehaviour, number, boolean][]` for terrains, etc.
- The `restore()` method assumes that the components stored in `this.terrains`, `this.grass`, and `this.trees` still exist and are accessible on the `Scene` object when `restore()` is called.
- The `extend()` method relies on `e[0]` being a unique identifier for the component type across snapshots.

## Configuration
No configuration.
