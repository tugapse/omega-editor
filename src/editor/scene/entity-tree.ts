import { Scene, SceneEntity } from 'omega-game-engine';

/** Removes an entity and everything under it from the scene. */
export function removeEntityTree(scene: Scene, entity: SceneEntity): void {
  const children = scene.objects.filter((e) => e.transform.parent?.parentEntity === entity);
  for (const child of children) removeEntityTree(scene, child);
  scene.removeEntity(entity);
}
