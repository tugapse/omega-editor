# PoseTools (`src/editor/animation/pose/pose-tools.service.ts`)

This service manages the interaction logic for manipulating character poses, including inverse kinematics (IK) and pose copying/pasting within an animation session.

## Look here to
- How to trigger the IK system for bone manipulation?
- Where is the current pose skeleton retrieved from during posing?
- How do I copy the current pose to paste it later?
- What is the mechanism for translating the gizmo mode (Translate vs Rotate) into the editor state?
- How is a pose reset to its original state?
- How is the `TwoBoneIk.reach` function called during a bone pull operation?

## Not here
- The definition of the `PoseSkeleton` structure: ([./pose-skeleton.md](editor/animation/pose/pose-skeleton.md)).
- The implementation details of `PoseCopy`: ([./pose-copy.md](editor/animation/pose/pose-copy.md)).
- The definition of the `AnimationSession` state: ([../animation-session.service.md](editor/animation/pose/animation-session.service.md)).

## How it works
### Initializing Gizmo Mode
1. The `constructor` runs, setting up an `effect` that monitors `this.session.posing()`.
2. If posing is active, it checks the state of `this.ik()` (the IK signal).
3. Based on `this.ik()`, it determines the `GizmoMode` (Translate if `this.ik()` is true, Rotate otherwise).
4. It calls `this.editor.gizmoMode.next(mode)` to update the editor's view state.

### Copying and Pasting a Pose
1. To copy, `copy()` retrieves the current skeleton via `this.skeleton()`.
2. If a skeleton exists, it creates a `PoseCopy` instance and sets it to `this.copied`.
3. To paste, `paste(mirrored)` retrieves the stored `PoseCopy`.
4. It calls `this.session.pose()` using either `pose.applyMirrored(skeleton)` or `pose.apply(skeleton)` depending on the `mirrored` flag.

### Pulling a Bone via IK
1. `pull(bone, to)` is called, requiring the `ik()` signal to be true to proceed with IK.
2. It identifies the necessary bone chain: `bone` (the target), `end` (bone's parent entity), `middle` (parent of `end`), and `top` (parent of `middle`).
3. If `top` exists, it calls `TwoBoneIk.reach(top.transform, middle.transform, bone, to, skeleton!.root.transform.right)` to perform the IK calculation.
4. It returns `true` if the IK calculation was initiated, `false` otherwise.

## Changing it
### Modifying the IK Trigger Logic
1. Update the condition inside the `constructor`'s `effect` to change when `GizmoMode` switches.
2. If changing the IK trigger, ensure the logic in `pull()` correctly handles the new state dependency.

### Changing Pose Application Behavior
1. Modify the `paste(mirrored)` method to alter how the pose is applied (e.g., change the default behavior of `pose.apply()`).
2. If changing the default, ensure the `mirrored` parameter logic is still valid for the new behavior.

## Contracts & pitfalls
- The `pull` method relies on a specific hierarchy: `top` must exist for IK to run; otherwise, it returns `false`.
- The `constructor`'s `effect` relies on `this.session.posing()` being the definitive source for whether pose manipulation is active.
- `paste()` assumes that the `PoseCopy` object, once created, contains valid transformation data relative to the skeleton it was copied from.

## Configuration
No configuration.
