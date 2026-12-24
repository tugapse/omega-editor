import { mat4, quat, vec3 } from 'gl-matrix';
import { SceneEntity, Transform } from 'omega-game-engine';
import { BoneNames } from './bone-names';
import { PoseSkeleton } from './pose-skeleton';

interface BonePose {
  local: quat;
  /** From the model's own pose, as seen by the character. */
  turn: quat | null;
  /** Where a bone that starts the skeleton is, as seen by the character. */
  place: vec3 | null;
}

/** A character's pose, taken to be put back, on it or on another with bones of the same names. */
export class PoseCopy {
  private constructor(private readonly bones: ReadonlyMap<string, BonePose>) {}

  static of(skeleton: PoseSkeleton): PoseCopy {
    const { root } = skeleton;
    root.transform.updateMatrices();
    const bind = skeleton.bindPose(), bones = new Map<string, BonePose>();
    for (const bone of skeleton.bones) {
      const rest = bind.get(bone), now = PoseCopy.seen(root, bone.transform.modelMatrix);
      bones.set(bone.name, {
        local: quat.clone(bone.transform.localRotationQuat),
        turn: rest ? quat.multiply(quat.create(), now, quat.conjugate(quat.create(), PoseCopy.seen(root, rest))) : null,
        place: skeleton.parentOf(bone) ? null : vec3.transformMat4(vec3.create(), bone.transform.worldPosition, PoseCopy.inverse(root)),
      });
    }
    return new PoseCopy(bones);
  }

  apply(skeleton: PoseSkeleton): void {
    for (const bone of skeleton.bones) {
      const pose = this.bones.get(bone.name);
      if (!pose) continue;
      bone.transform.setLocalRotationQuat(pose.local);
      if (pose.place) PoseCopy.put(skeleton, bone, pose.place);
      bone.transform.updateMatrices();
    }
  }

  /**
   * Puts the pose with its sides swapped, whatever way each bone's axes point: what counts is how
   * far each one is from the model's own pose, seen in a mirror between left and right.
   */
  applyMirrored(skeleton: PoseSkeleton): void {
    const { root } = skeleton, bind = skeleton.bindPose();
    for (const bone of skeleton.bones) {
      const pose = this.bones.get(BoneNames.mirrored(bone.name)) ?? this.bones.get(bone.name), rest = bind.get(bone);
      if (!pose?.turn || !rest) continue;
      const [x, y, z, w] = pose.turn;
      const seen = quat.multiply(quat.create(), quat.fromValues(x, -y, -z, w), PoseCopy.seen(root, rest));
      bone.transform.worldRotationQuat = quat.multiply(quat.create(), root.transform.worldRotationQuat, seen);
      if (pose.place) PoseCopy.put(skeleton, bone, vec3.fromValues(-pose.place[0], pose.place[1], pose.place[2]));
      bone.transform.updateMatrices();
    }
  }

  /** Puts the bones as the model's file has them. */
  static reset(skeleton: PoseSkeleton): void {
    for (const [bone, rest] of skeleton.bindPose()) {
      bone.transform.worldRotationQuat = Transform.rotationOf(quat.create(), rest);
      if (!skeleton.parentOf(bone)) bone.transform.worldPosition = mat4.getTranslation(vec3.create(), rest);
      bone.transform.updateMatrices();
    }
  }

  private static put({ root }: PoseSkeleton, bone: SceneEntity, place: vec3): void {
    bone.transform.worldPosition = vec3.transformMat4(vec3.create(), place, root.transform.modelMatrix);
  }

  /** A world turn as the character sees it. */
  private static seen(root: SceneEntity, world: mat4): quat {
    const own = quat.conjugate(quat.create(), root.transform.worldRotationQuat);
    return quat.multiply(own, own, Transform.rotationOf(quat.create(), world));
  }

  private static inverse(root: SceneEntity): mat4 {
    return mat4.invert(mat4.create(), root.transform.modelMatrix) ?? mat4.create();
  }
}
