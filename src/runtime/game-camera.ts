import { Camera, SceneEntity } from 'omega-game-engine';

/** The camera a game is seen through. */
export class GameCamera {
  /**
   * The camera the game is seen through. While it runs, a scene camera its
   * scripts made the main one (Camera.setMainCamera) is kept; otherwise it is
   * the scene's main camera (Camera.findMain), or null.
   *
   * @param objects The scene's entities.
   * @param current The camera that is the main one now.
   * @param running Whether the game is running.
   */
  static pick(
    objects: readonly SceneEntity[],
    current: Camera | null | undefined,
    running: boolean,
  ): Camera | null {
    if (running && current?.active && objects.includes(current)) return current;
    return Camera.findMain(objects);
  }

  /**
   * Gives a camera the shape of the screen.
   * @param camera The camera.
   * @param width The screen's width.
   * @param height The screen's height.
   */
  static fit(camera: Camera, width: number, height: number): void {
    if (width <= 0 || height <= 0 || Math.abs(camera.aspectRatio - width / height) <= 1e-6) return;
    camera.aspectRatio = width / height;
    camera.updateProjectionMatrix();
  }
}

