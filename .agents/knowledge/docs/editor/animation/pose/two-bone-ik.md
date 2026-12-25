# TwoBoneIk (`src/editor/animation/pose/two-bone-ik.ts`)

This file implements the TwoBoneIk class, which calculates the necessary rotations for two connected bones (like a thigh and shin) to position an end effector towards a specified target point in world space.

## Look here to
- How to make the limb stretch towards the target if it is out of reach?
- Where is the logic for bending the middle bone (knee/elbow) based on the target distance?
- How to adjust the default bend axis when calculating the IK solution?
- How does the `TwoBoneIk.turn` method apply rotations to a bone's transform?

## Not here
- The definition of `Transform` or `quat`/`vec3` types (these come from `omega-game-engine` and `gl-matrix` respectively).
- The specific structure of the bone transforms being passed in.

## How it works
### Calculating IK Reach
1. The method starts by preserving the end bone's rotation (`kept = end.worldRotationQuat`).
2. It calculates the distances between the three points (top, middle, end) and determines the maximum reachable distance (`far`).
3. It calculates the necessary rotation axis and angle to bend the middle bone towards the target, using `TwoBoneIk.across` and `TwoBoneIk.turn`.
4. It calculates the rotation needed for the top bone to orient the entire limb towards the target using `TwoBoneIk.turn`.
5. Finally, the end bone's rotation is restored (`end.worldRotationQuat = kept`), and its matrices are updated.

### Handling Near-Zero Lengths
- If the upper or lower bone segment length is near zero, the method returns immediately.

## Changing it
### Modifying the Target Reach Calculation
1. Adjust the calculation of `far` within `TwoBoneIk.reach` to change how the maximum distance is determined relative to the target.
2. If the logic relies on `MARGIN`, update the `MARGIN` constant at the top of the file.
3. Ensure that any changes to `far` are tested against the edge case where the limb is fully extended.

### Changing the Default Bend Axis
1. Modify the default value passed to `vec3.fromValues(1, 0, 0)` in the `TwoBoneIk.reach` signature.
2. If the default axis is changed, verify that `TwoBoneIk.across` handles the new axis correctly when the cross product is near zero.

## Contracts & pitfalls
- The `end` bone's rotation must be explicitly restored after calculation (`end.worldRotationQuat = kept`) to maintain its original orientation relative to the IK solution.
- The function assumes that the input transforms (`top`, `middle`, `end`) are valid and have updatable matrices.
- The `TwoBoneIk.across` method has a fallback mechanism for generating a perpendicular axis if the bone vector is aligned with the primary axes (checking `Math.abs(along[1]) < 0.9`).
- The IK solution relies on the geometric properties of the triangle formed by the three bones and the target.

## Configuration
No configuration.
