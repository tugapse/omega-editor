import { SceneEntity, SkinnedMeshData, SkinnedMeshRendererBehaviour } from 'omega-game-engine';
import { PoseSkeleton } from '@editor/animation/pose/pose-skeleton';

/** The most joints of a skin that are told apart. */
export const MAX_JOINTS = 256;

/** What a bone moves of one skinned mesh. */
export interface JointInfluence {
  /** The bone's place in the skin; -1 when the mesh does not follow it. */
  own: number;
  /** One bit for each joint that goes along: the bones that hang from it. */
  carried: Uint32Array;
}

/** Which parts of the skinned meshes a bone moves: with its own weights, and through the bones that hang from it. */
export class BoneInfluence {
  /** The joints of each mesh with some vertex that follows them. */
  private static readonly weighted = new WeakMap<SkinnedMeshData, ReadonlySet<number>>();

  static of(skeleton: PoseSkeleton, skin: SkinnedMeshRendererBehaviour, bone: SceneEntity): JointInfluence {
    const carried = new Uint32Array(MAX_JOINTS / 32), byId = new Map(skeleton.bones.map((b) => [b.uuid, b]));
    skin.boneIds.slice(0, MAX_JOINTS).forEach((id, joint) => {
      let above = byId.get(id) ?? null;
      if (above === bone) return;
      while (above && above !== bone) above = skeleton.parentOf(above);
      if (above) carried[joint >> 5] |= 1 << (joint & 31);
    });
    return { own: skin.boneIds.indexOf(bone.uuid), carried };
  }

  /** Whether some vertex follows the bone itself. A bone without any only carries others. */
  static movesMesh(skeleton: PoseSkeleton, bone: SceneEntity): boolean {
    return skeleton.skins.some((skin) => {
      const joint = skin.boneIds.indexOf(bone.uuid), mesh = skin.mesh?.meshData as SkinnedMeshData | undefined;
      return joint >= 0 && !!mesh?.joints?.length && BoneInfluence.jointsOf(mesh).has(joint);
    });
  }

  private static jointsOf(mesh: SkinnedMeshData): ReadonlySet<number> {
    let joints = BoneInfluence.weighted.get(mesh);
    if (!joints) {
      const found = new Set<number>();
      mesh.weights.forEach((weight, i) => weight > 0 && found.add(mesh.joints[i]));
      BoneInfluence.weighted.set(mesh, (joints = found));
    }
    return joints;
  }
}
