# PoseSkeleton (`src/editor/animation/pose/pose-skeleton.ts`)

This class manages the hierarchical structure and binding poses for a character's bones derived from `SceneEntity` and `SkinnedMeshRendererBehaviour` components.

## Look here to
- determine if a specific `SceneEntity` is part of the character's bone structure
- calculate the world-space bind pose matrix for each bone in the skeleton
- instantiate a `PoseSkeleton` given a root `SceneEntity` and associated skins
- find the direct parent bone of a given bone entity within the skeleton

## Not here
- The definition of `SceneEntity` or `SkinnedMeshRendererBehaviour` (see `omega-game-engine`).
- The implementation details of matrix math (handled by `gl-matrix`).

## How it works
### Instantiating PoseSkeleton
1. `PoseSkeleton.of(root)` is called to determine if a skeleton exists under `root`.
2. It gathers all `SkinnedMeshRendererBehaviour` instances under `root` and collects all associated `boneIds`.
3. It filters all entities under `root` to find those whose UUIDs match the collected `boneIds`.
4. If bones are found, a new `PoseSkeleton` is created, which calculates the parent relationships (`this.parents`) by traversing upwards from each bone until a parent bone or the root is found.

### Calculating Bind Pose
1. `bindPose()` iterates over every `SkinnedMeshRendererBehaviour` (`skin`) associated with the skeleton.
2. For each bone ID in the skin, it retrieves the corresponding `SceneEntity` (`bone`) and the inverse bind matrix (`inverse`) from the skin.
3. It calculates the bind matrix by multiplying the inverse bind matrix, the skin's parent's model matrix, and the inverse bind matrix again.
4. The resulting bone and its calculated world-space bind pose matrix are stored in the returned `Map`.

## Changing it
### Modifying bone hierarchy traversal
1. Change the logic within `PoseSkeleton.under(root)` to alter how descendant entities are collected from a root `SceneEntity`.
2. Update the recursive traversal logic in `PoseSkeleton.under` if the definition of `SceneEntity.transform.children` or `SceneEntity.parentEntity` changes.

## Contracts & pitfalls
- The `parents` map relies on traversing upwards from a bone until it finds a parent that is also present in the `bones` set, or reaches `null`.
- `bindPose()` assumes that `skin.inverseBinds[i]` and `skin.parent.transform.modelMatrix` are valid for the bone ID being processed.
- The `PoseSkeleton.under` helper recursively traverses the entity tree; ensure that `SceneEntity` structure remains consistent for this traversal to be accurate.

## Configuration
No configuration.
