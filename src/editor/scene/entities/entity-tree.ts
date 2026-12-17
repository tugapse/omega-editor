import { Scene, SceneEntity } from 'omega-game-engine';

/** Operations on a scene's tree of entities. */
export class EntityTree {
  /**
   * Removes an entity and everything under it from the scene.
   * @param scene The scene containing the entity.
   * @param entity The entity to remove and its entire subtree.
   */
  static remove(scene: Scene, entity: SceneEntity): void {
    const children = scene.objects.filter((e) => e.transform.parent?.parentEntity === entity);
    for (const child of children) EntityTree.remove(scene, child);
    scene.removeEntity(entity);
  }

  /**
   * A name none of `taken` has: `base` itself when free, else `base (1)`,
   * `base (2)`... A copy of `Tree (2)` counts on from `Tree`, not `Tree (2) (1)`.
   * @param taken An iterable collection of names already in use.
   * @param base The base name to check for uniqueness.
   * @returns A unique name string.
   */
  static uniqueName(taken: Iterable<string>, base: string): string {
    const names = new Set(taken);
    if (!names.has(base)) return base;
    const stem = base.replace(/ \(\d+\)$/, '');
    let i = 1;
    while (names.has(`${stem} (${i})`)) i++;
    return `${stem} (${i})`;
  }

  /**
   * Moves `entity` right after `anchor` in the scene's object order, which is
   * the order siblings are listed in.
   * @param objects The array of scene entities (siblings).
   * @param entity The entity to move.
   * @param anchor The entity after which the target entity should be placed.
   */
  static placeAfter(objects: SceneEntity[], entity: SceneEntity, anchor: SceneEntity): void {
    const from = objects.indexOf(entity);
    if (from < 0 || !objects.includes(anchor)) return;
    objects.splice(from, 1);
    objects.splice(objects.indexOf(anchor) + 1, 0, entity);
  }

  /**
   * True when `ancestor` is above `entity` (its parent, its parent's parent...).
   * @param entity The entity whose ancestry is being checked.
   * @param ancestor The potential ancestor entity.
   * @returns True if the ancestor is in the entity's lineage, false otherwise.
   */
  static isDescendant(entity: SceneEntity, ancestor: SceneEntity): boolean {
    for (let t = entity.transform.parent; t; t = t.parent) {
      if (t === ancestor.transform) return true;
    }
    return false;
  }

  /**
   * The entities that are not under another one of them, in the order given.
   * @param entities An array of all scene entities.
   * @returns An array containing only the top-level entities.
   */
  static topLevel(entities: SceneEntity[]): SceneEntity[] {
    const unique = [...new Set(entities)];
    return unique.filter((e) => !unique.some((other) => other !== e && EntityTree.isDescendant(e, other)));
  }

  /**
   * The entity, its children, their children... including those made at run time (a terrain's chunks).
   * @param objects The array of all scene objects to search within.
   * @param root The root entity whose entire subtree should be collected.
   * @returns An array containing the root entity and all its descendants.
   */
  static subtree(objects: SceneEntity[], root: SceneEntity): SceneEntity[] {
    const out = [root];
    for (let i = 0; i < out.length; i++) {
      for (const e of objects) if (e.transform.parent?.parentEntity === out[i]) out.push(e);
    }
    return out;
  }

  /**
   * Puts `entity` inside `target` (as its last child) or above / below it
   * (as its sibling). Sibling order follows the scene's object order.
   * @param objects The array of scene entities (siblings) to modify.
   * @param entity The entity being moved.
   * @param target The entity defining the placement context.
   * @param position Specifies whether the entity should be inside, above, or below the target.
   */
  static move(objects: SceneEntity[], entity: SceneEntity, target: SceneEntity, position: DropPosition): void {
    const parent = position === 'inside' ? target.transform : target.transform.parent;
    if (entity.transform.parent !== parent) entity.transform.setParent(parent ?? null);
    if (position === 'inside') return;
    objects.splice(objects.indexOf(entity), 1);
    const at = objects.indexOf(target);
    objects.splice(position === 'above' ? at : at + 1, 0, entity);
  }
}

export type DropPosition = 'above' | 'below' | 'inside';

