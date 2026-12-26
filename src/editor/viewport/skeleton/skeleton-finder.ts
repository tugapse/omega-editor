import { Scene, SceneEntity, SkinnedMeshRendererBehaviour, Transform } from 'omega-game-engine';
import { AnimatorClipList } from '@editor/animation/animator-clip-list';
import { PoseSkeleton } from '@editor/animation/pose/pose-skeleton';

/** Finds the skeleton a selected entity has to do with: a character, one of its bones or one of its meshes. */
export class SkeletonFinder {
  private entity: SceneEntity | null = null;
  private entities = -1;
  private found: PoseSkeleton | null = null;

  /** The skeleton of what is selected; null for anything else. Looked for again when the scene's entities change. */
  of(entity: SceneEntity | null): PoseSkeleton | null {
    const count = entity?.scene?.objects.length ?? 0;
    if (entity !== this.entity || count !== this.entities) {
      this.entity = entity;
      this.entities = count;
      this.found = entity?.scene ? SkeletonFinder.find(entity.scene, entity) : null;
    }
    return this.found;
  }

  static find(scene: Scene, entity: SceneEntity): PoseSkeleton | null {
    for (const holder of scene.objects)
      for (const skin of holder.behaviours) {
        if (!(skin instanceof SkinnedMeshRendererBehaviour) || !skin.boneIds.length) continue;
        const root = SkeletonFinder.rootOf(scene, holder, skin);
        if (root && (entity === root || entity === holder || skin.boneIds.includes(entity.uuid))) return PoseSkeleton.of(root);
      }
    return null;
  }

  /** The character: what has the Animator over the mesh, or else the nearest entity over both the mesh and its bones. */
  private static rootOf(scene: Scene, holder: SceneEntity, skin: SkinnedMeshRendererBehaviour): SceneEntity | null {
    const bone = scene.objects.find((e) => skin.boneIds.includes(e.uuid));
    if (!bone) return null;
    const over = new Set(SkeletonFinder.up(bone.transform));
    const animated = AnimatorClipList.rootOf(holder);
    if (animated && over.has(animated)) return animated;
    return SkeletonFinder.up(holder.transform).find((e) => over.has(e)) ?? null;
  }

  /** An entity and those above it, the nearest first. */
  private static up(from: Transform): SceneEntity[] {
    const entities: SceneEntity[] = [];
    for (let at: Transform | null | undefined = from; at; at = at.parent) if (at.parentEntity) entities.push(at.parentEntity);
    return entities;
  }
}
