import { Camera, SceneEntity } from 'omega-game-engine';

/** What the viewport shows: the editor's view with its tools, or the game's camera. */
export type ViewMode = 'scene' | 'game';

/**
 * The camera the Game view draws through. While the game plays, a scene
 * camera its scripts made the main one (Camera.setMainCamera) is kept;
 * otherwise it is the scene's main camera (Camera.findMain), or null.
 */
export function gameViewCamera(
  objects: readonly SceneEntity[],
  current: Camera | null | undefined,
  editorCamera: Camera,
  running: boolean,
): Camera | null {
  if (running && current && current !== editorCamera && current.active && objects.includes(current)) return current;
  return Camera.findMain(objects);
}

/** Marks `camera` as the scene's main camera and unmarks the others. */
export function makeMainCamera(objects: readonly SceneEntity[], camera: Camera): void {
  for (const entity of objects) {
    if (entity instanceof Camera) entity.isMain = entity === camera;
  }
}
