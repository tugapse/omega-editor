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
