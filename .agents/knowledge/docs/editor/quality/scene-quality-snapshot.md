# SceneQualitySnapshot (`src/editor/quality/scene-quality-snapshot.ts`)

This class captures and restores the specific rendering quality settings (pipeline, terrain, grass, and vegetation) of a `Scene` at a point in time.

## Look here to
- How to capture the current quality state of a `Scene` instance.
- How to merge new quality settings into an existing `SceneQualitySnapshot` using `extend()`.
- How to revert a `Scene` to the state captured by this snapshot using `restore()`.
- Where the initial quality settings for terrains, grass, and trees are extracted from the `Scene`.

## Not here
- The definition of `SceneQualityKey` is in [./quality-model.md](/src/editor/quality/quality-model.md).
- The logic for reading/writing pipeline settings is handled by `SceneQualityEditor` ([./scene-quality-editor.md](/src/editor/quality/scene-quality-editor.md)).
- The core types `Scene`, `TerrainBehaviour`, etc., are imported from `omega-game-engine`.

## How it works
### Creating a Snapshot
1. Instantiate `SceneQualitySnapshot` with a `Scene`.
2. `SceneQualityEditor.terrainParts(scene)` extracts current terrain configurations.
3. `scene.renderPipeline` is accessed to capture pipeline quality settings and `targetFrameRate`.
4. Terrain, grass, and tree configurations are mapped into internal arrays, storing the behaviour object along with its current parameters (e.g., `lodBias`, `radius`, `density`).

### Extending a Snapshot
1. Call `extend()` on an existing snapshot.
2. A new `SceneQualitySnapshot` is created using the same `scene` to capture the *current* state.
3. The private helper function `add` merges the new configurations (terrains, grass, trees) from the new snapshot into the existing snapshot's arrays, only adding elements whose behaviour object is not already present.

### Restoring a Snapshot
1. Call `restore()` on the snapshot.
2. Pipeline settings are written back to the `Scene` using `SceneQualityEditor.write` for each entry in `this.pipeline`.
3. For each stored terrain, `lodBias` and `triplanar` are set, followed by calling `t.applyLod()`.
4. For each stored grass element, `radius` and `density` are set.
5. For each stored tree element, `density` and `castShadows` are set.

## Changing it
### Modifying how pipeline settings are captured
1. Modify the constructor to change which properties are copied from `scene.renderPipeline`.
2. Ensure the new properties are compatible with `SceneQualityKey` if they are to be restored later.
3. Verify that `SceneQualityEditor.write` can handle the new data types.

### Changing the merging logic in `extend()`
1. Modify the `add` helper function within `extend()` to change how uniqueness is determined (currently based on the behaviour object reference `e[0]`).
2. Update the call sites within `extend()` if the structure of the data being merged changes.

## Contracts & pitfalls
- The constructor relies on `SceneQualityEditor.terrainParts(scene)` correctly enumerating all relevant terrain parts in the scene.
- `extend()` relies on the behaviour objects (`TerrainBehaviour`, etc.) remaining the same instances across snapshots for the `Set` logic to correctly identify known elements.
- `restore()` assumes that the behaviour objects stored in the snapshot still exist and are accessible on the `Scene` instance when `restore()` is called.
- The pipeline restoration uses `SceneQualityKey`, meaning any custom key used must be valid for `SceneQualityEditor.write`.

## Configuration
No configuration.
