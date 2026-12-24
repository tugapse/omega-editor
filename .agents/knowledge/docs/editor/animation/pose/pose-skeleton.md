# PoseSkeleton (`src/editor/animation/pose/pose-skeleton.ts`)

This file defines the `PoseSkeleton` class, which structures and manages the hierarchy of bones (`SceneEntity`s) associated with skinned meshes within a scene entity.

## Look here to
- determine if a given `SceneEntity` is part of the skeleton structure managed by `PoseSkeleton`
- find the direct parent bone for a specific bone entity within the skeleton hierarchy
- calculate the `bindPose` matrix for all bones based on associated `SkinnedMeshRendererBehaviour` data
- instantiate a `PoseSkeleton` from a root `SceneEntity` and its associated skinned meshes

## Not here
- The definition of `SceneEntity` or `SkinnedMeshRendererBehaviour` (see `omega-game-engine`)
- The implementation of matrix operations (e.g., `mat4.multiply`, `mat4.invert` from `gl-matrix`)

## How it works
### Instantiating PoseSkeleton
1. `PoseSkeleton.of(root)` is called to create a skeleton from a `root` `SceneEntity`.
2. It gathers all `SkinnedMeshRendererBehaviour` instances under the root.
3. It collects all bone IDs from these behaviours to form a set of relevant bone UUIDs.
4. It filters all entities under the root to find entities matching those bone UUIDs.
5. If bones are found, a new `PoseSkeleton` is constructed using the root, the set of bones, and the list of skins.
6. The constructor iterates over the bones to build the `parents` map, determining the structural parent for each bone.

### Calculating Bind Pose
1. `bindPose()` iterates over every `skin` in `this.skins`.
2. For each skin, it iterates over the `boneIds` provided by that skin.
3. It retrieves the corresponding `bone` from the internal `byId` map.
4. It calculates the `bind` matrix by inverting the skin's `inverseBinds[i]`.
5. The final pose matrix is calculated as `bind * skin.parent.transform.modelMatrix * bind`.
6. The resulting map contains all bones that successfully generated a pose matrix.

## Changing it
### Modifying bone parent calculation logic
1. Modify the `while` loop inside the `PoseSkeleton` constructor to change how the ancestor search for `this.parents` is performed.
2. Ensure that any changes to the ancestor search correctly handle `null` or missing parent entities.

### Altering the bone identification process
1. Modify `PoseSkeleton.of(root)` to change how `ids` are collected from `SkinnedMeshRendererBehaviour` instances.
2. Adjust the filtering logic in `PoseSkeleton.of(root)` if the criteria for identifying a bone entity needs to change beyond matching `boneIds`.

## Contracts & pitfalls
- The `parents` map relies on the structure of `SceneEntity.transform.parent` and the `bones` set being consistent during construction.
- `bindPose()` assumes that if `inverse` is present, `mat4.invert` can successfully compute a valid matrix.
- The `under` static method relies on `SceneEntity.transform.children` and `parentEntity` being correctly populated for traversal.
- The `bindPose` calculation uses `skin.parent.transform.modelMatrix`, implying that the parent entity must have a valid transform when the pose is calculated.

## Configuration
No configuration.
