import { Scene, SceneEntity } from 'omega-game-engine';

/** Removes an entity and everything under it from the scene. */
export function removeEntityTree(scene: Scene, entity: SceneEntity): void {
  const children = scene.objects.filter((e) => e.transform.parent?.parentEntity === entity);
  for (const child of children) removeEntityTree(scene, child);
  scene.removeEntity(entity);
}

/**
 * A name none of `taken` has: `base` itself when free, else `base (1)`,
 * `base (2)`... A copy of `Tree (2)` counts on from `Tree`, not `Tree (2) (1)`.
 */
export function uniqueEntityName(taken: Iterable<string>, base: string): string {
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
 */
export function placeAfter(objects: SceneEntity[], entity: SceneEntity, anchor: SceneEntity): void {
  const from = objects.indexOf(entity);
  if (from < 0 || !objects.includes(anchor)) return;
  objects.splice(from, 1);
  objects.splice(objects.indexOf(anchor) + 1, 0, entity);
}

/** True when `ancestor` is above `entity` (its parent, its parent's parent...). */
export function isDescendantOf(entity: SceneEntity, ancestor: SceneEntity): boolean {
  for (let t = entity.transform.parent; t; t = t.parent) {
    if (t === ancestor.transform) return true;
  }
  return false;
}

/** The entities that are not under another one of them, in the order given. */
export function topLevel(entities: SceneEntity[]): SceneEntity[] {
  const unique = [...new Set(entities)];
  return unique.filter((e) => !unique.some((other) => other !== e && isDescendantOf(e, other)));
}

/** The entity, its children, their children... including those made at run time (a terrain's chunks). */
export function subtreeWithTransient(objects: SceneEntity[], root: SceneEntity): SceneEntity[] {
  const out = [root];
  for (let i = 0; i < out.length; i++) {
    for (const e of objects) if (e.transform.parent?.parentEntity === out[i]) out.push(e);
  }
  return out;
}

export type DropPosition = 'above' | 'below' | 'inside';

/**
 * Puts `entity` inside `target` (as its last child) or above / below it
 * (as its sibling). Sibling order follows the scene's object order.
 */
export function moveEntity(objects: SceneEntity[], entity: SceneEntity, target: SceneEntity, position: DropPosition): void {
  const parent = position === 'inside' ? target.transform : target.transform.parent;
  if (entity.transform.parent !== parent) entity.transform.setParent(parent ?? null);
  if (position === 'inside') return;
  objects.splice(objects.indexOf(entity), 1);
  const at = objects.indexOf(target);
  objects.splice(position === 'above' ? at : at + 1, 0, entity);
}
