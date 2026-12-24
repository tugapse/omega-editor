# PoseCopy (`src/editor/animation/pose/pose-copy.ts`)

This class manages and applies a snapshot of a character's pose data, allowing for the application of the pose, mirroring it, or resetting it to the model's original bind pose.

## Look here to
- How do I generate a `PoseCopy` from an existing `PoseSkeleton`?
- Where is the logic to apply a stored pose onto a `PoseSkeleton`?
- How can I apply a mirrored version of a saved pose?
- How is the original bind pose restored on a `PoseSkeleton`?
- What is the calculation for `turn` when creating a `PoseCopy`?

## Not here
- The definition of a bone's local pose (`BonePose` interface) is defined within this file.
- The structure of the `PoseSkeleton` itself is defined in [./pose-skeleton.md](/src/editor/animation/pose/pose-skeleton.md).
- The bone names used for mirroring are defined in [./bone-names.md](/src/editor/animation/pose/bone-names.md).

## How it works
### Creating a PoseCopy from Skeleton
1. Call `PoseCopy.of(skeleton: PoseSkeleton)` using the input skeleton.
2. The root's transform matrices are updated via `root.transform.updateMatrices()`.
3. `skeleton.bindPose()` is called to get the bind pose.
4. The code iterates over `skeleton.bones`.
5. For each bone, `PoseCopy.seen(root, bone.transform.modelMatrix)` calculates the current world rotation seen by the root.
6. The `BonePose` is constructed, calculating `turn` based on the current pose and the bind pose's seen rotation.
7. `place` is calculated as the bone's world position transformed by the inverse of the root's matrix, unless the bone has a parent.
8. A new `PoseCopy` instance is returned containing the collected bone poses.

### Applying the Pose
1. Call `poseCopy.apply(skeleton: PoseSkeleton)` with the target skeleton.
2. The code iterates over `skeleton.bones`.
3. For each bone, it retrieves the corresponding `pose` from the `PoseCopy`'s internal map.
4. `bone.transform.setLocalRotationQuat(pose.local)` sets the local rotation.
5. If `pose.place` exists, `PoseCopy.put(skeleton, bone, pose.place)` sets the world position.
6. `bone.transform.updateMatrices()` is called to finalize the bone's transformation.

### Applying Mirrored Pose
1. Call `poseCopy.applyMirrored(skeleton: PoseSkeleton)` with the target skeleton.
2. The code iterates over `skeleton.bones`.
3. It attempts to find a pose using `BoneNames.mirrored(bone.name)` or falls back to `bone.name`.
4. If a pose and the bone's bind pose (`rest`) exist, the mirroring logic is executed.
5. The `turn` quaternion is modified by applying a reflection transformation (x, -y, -z, w).
6. The bone's world rotation is updated using `quat.multiply(quat.create(), root.transform.worldRotationQuat, seen)`.
7. The bone's world position is updated by negating the X component of `pose.place` before calling `PoseCopy.put`.
8. `bone.transform.updateMatrices()` finalizes the bone's transformation.

### Resetting to Bind Pose
1. Call `PoseCopy.reset(skeleton: PoseSkeleton)`.
2. The code iterates over the entries returned by `skeleton.bindPose()`.
3. `bone.transform.worldRotationQuat` is set using `Transform.rotationOf(quat.create(), rest)`.
4. If the bone has no parent, `bone.transform.worldPosition` is set using the translation from the bind pose matrix.
5. `bone.transform.updateMatrices()` is called.

## Changing it
### Modifying how a PoseCopy is initialized
1. Modify the logic inside `PoseCopy.of(skeleton: PoseSkeleton)` to change how `turn` or `place` is calculated during pose capture.
2. Ensure that any changes to the calculation logic are consistent with the expected input/output structure of `BonePose`.

### Changing the Mirroring transformation
1. Modify the quaternion manipulation within `PoseCopy.applyMirrored(skeleton: PoseSkeleton)` to alter the reflection applied to the pose.
2. Verify that the fallback logic (`this.bones.get(bone.name)`) still functions correctly if the mirrored name is not found.

### Altering the Bind Pose Reset Behavior
1. Modify `PoseCopy.reset(skeleton: PoseSkeleton)` to change how world position is set when a bone has no parent.
2. Ensure that `Transform.rotationOf` and `mat4.getTranslation` are used correctly according to the expected output of `skeleton.bindPose()`.

## Contracts & pitfalls
- The `PoseCopy` relies on `PoseSkeleton` having bones with matching names between the stored pose and the skeleton being applied/reset.
- `PoseCopy.of` assumes `skeleton.bindPose()` provides the necessary reference data for calculating `turn`.
- `applyMirrored` requires that the bone name exists in the `PoseCopy` either directly or via `BoneNames.mirrored(bone.name)`.
- The `place` calculation in `PoseCopy.of` relies on `PoseCopy.inverse(root)` correctly inverting the root's model matrix.

## Configuration
No configuration.
