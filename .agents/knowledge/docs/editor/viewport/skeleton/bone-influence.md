# BoneInfluence (`src/editor/viewport/skeleton/bone-influence.ts`)

This file calculates and manages the influence relationships between bones and skinned meshes, determining which bones affect a mesh's vertices.

## Look here to
- determine the influence relationship (`JointInfluence`) between a specific bone and a skinned mesh.
- check if a bone has any direct influence over a skinned mesh's vertices (`movesMesh`).
- understand how the `BoneInfluence.weighted` cache is populated for a `SkinnedMeshData`.

## Not here
- The definition of a `PoseSkeleton` structure: see [editor/animation/pose/pose-skeleton.md](/editor/animation/pose/pose-skeleton.md).
- The definition of `SkinnedMeshData` or `SkinnedMeshRendererBehaviour`: these are imported from `omega-game-engine`.

## How it works
### Calculating Joint Influence
1. Call `BoneInfluence.of(skeleton, skin, bone)` to determine influence.
2. Initialize `carried` array based on `MAX_JOINTS`.
3. Iterate over `skin.boneIds` up to `MAX_JOINTS`.
4. For each joint ID, find the corresponding bone (`above`) starting from the joint's bone ID and traversing up the skeleton hierarchy using `skeleton.parentOf()`.
5. If a valid ancestor bone (`above`) is found and is not the target `bone`, set the corresponding bit in the `carried` array for that joint.
6. Return the `JointInfluence` containing the bone's index (`own`) and the calculated `carried` array.

### Checking Bone Mesh Movement
1. Call `BoneInfluence.movesMesh(skeleton, bone)`.
2. Iterate through `skeleton.skins`.
3. For each skin, find the joint index of the target `bone` within `skin.boneIds`.
4. If the joint index is valid and the mesh data exists, call `BoneInfluence.jointsOf(mesh)` to get the set of influenced joints.
5. Return true if the set of influenced joints contains the bone's joint index.

### Caching Vertex Influences
1. Call `BoneInfluence.jointsOf(mesh)` to retrieve the set of joints influencing a mesh.
2. Check the static `BoneInfluence.weighted` WeakMap for the `mesh`.
3. If not present, iterate over `mesh.weights`. If a weight is greater than 0, add the corresponding joint index to a new `Set`.
4. Store this new set in `BoneInfluence.weighted` against the `mesh`.

## Changing it
### Adjusting Maximum Joint Count
1. Change the constant `MAX_JOINTS` in `src/editor/viewport/skeleton/bone-influence.ts`.
2. Update the size calculation for `carried` array in `BoneInfluence.of` if the change affects the bitmask logic (e.g., `new Uint32Array(MAX_JOINTS / 32)`).

## Contracts & pitfalls
- The `carried` array uses bit packing where each element in the `Uint32Array` represents 32 joint influences.
- `BoneInfluence.weighted` relies on `SkinnedMeshData` objects being stable references for correct cache lookups.
- `BoneInfluence.of` assumes that `skin.boneIds` contains valid UUIDs present in `skeleton.bones`.
- The calculation of `own` relies on `skin.boneIds.indexOf(bone.uuid)` returning the correct index relative to the skin's bone list.

## Configuration
No configuration.
