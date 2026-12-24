import { mat4 } from 'gl-matrix';
import { SceneEntity, SkinnedMeshRendererBehaviour } from 'omega-game-engine';

/** The bones of a character: the entities that the skinned meshes under an entity follow. */
export class PoseSkeleton {
  /** Those above first. */
  readonly bones: readonly SceneEntity[];
  private readonly parents = new Map<SceneEntity, SceneEntity | null>();

  private constructor(readonly root: SceneEntity, bones: ReadonlySet<SceneEntity>, private readonly skins: readonly SkinnedMeshRendererBehaviour[]) {
    this.bones = PoseSkeleton.under(root).filter((e) => bones.has(e));
    for (const bone of this.bones) {
      let above = bone.transform.parent;
      while (above && !(above.parentEntity && bones.has(above.parentEntity))) above = above.parent;
      this.parents.set(bone, above?.parentEntity ?? null);
    }
  }

  /** The skeleton under an entity; null when no mesh there has bones. */
  static of(root: SceneEntity): PoseSkeleton | null {
    const skins = PoseSkeleton.under(root).flatMap((e) => e.behaviours.filter((b): b is SkinnedMeshRendererBehaviour => b instanceof SkinnedMeshRendererBehaviour));
    const ids = new Set(skins.flatMap((s) => s.boneIds));
    const bones = new Set(PoseSkeleton.under(root).filter((e) => ids.has(e.uuid)));
    return bones.size ? new PoseSkeleton(root, bones, skins) : null;
  }

  has(entity: SceneEntity | null | undefined): boolean {
    return !!entity && this.parents.has(entity);
  }

  /** The bone a bone hangs from; null for one that starts the skeleton. */
  parentOf(bone: SceneEntity): SceneEntity | null {
    return this.parents.get(bone) ?? null;
  }

  /** Where the model's file has each bone, in world space, those above first. Bones of a model still loading are missing. */
  bindPose(): Map<SceneEntity, mat4> {
    const pose = new Map<SceneEntity, mat4>(), byId = new Map(this.bones.map((b) => [b.uuid, b]));
    for (const skin of this.skins)
      skin.boneIds.forEach((id, i) => {
        const bone = byId.get(id), inverse = skin.inverseBinds[i], bind = inverse && mat4.invert(mat4.create(), inverse);
        if (bone && bind && !pose.has(bone)) pose.set(bone, mat4.multiply(bind, skin.parent.transform.modelMatrix, bind));
      });
    return new Map(this.bones.flatMap((b) => (pose.has(b) ? [[b, pose.get(b)!] as const] : [])));
  }

  private static under(root: SceneEntity): SceneEntity[] {
    return [root, ...root.transform.children.flatMap((c) => (c.parentEntity ? PoseSkeleton.under(c.parentEntity) : []))];
  }
}
