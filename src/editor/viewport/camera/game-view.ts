import { Camera, SceneEntity } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';
import { GameCamera } from '../../../runtime/game-camera';

const tr = scoped('editor.scene.game_view');

/** What the viewport shows: the editor's view with its tools, the interface to be edited, or the game's camera. */
export type ViewMode = 'scene' | 'ui' | 'game';

/** The Game view: its camera and shape. */
export class GameView {
  /**
   * The camera the Game view draws through. While the game plays, a scene
   * camera its scripts made the main one (Camera.setMainCamera) is kept;
   * otherwise it is the scene's main camera (Camera.findMain), or null.
   *
   * @param objects The array of scene entities to search within.
   * @param current The currently active camera instance.
   * @param editorCamera The camera used by the editor interface.
   * @param running Whether the game simulation is currently running.
   * @returns The camera to use for rendering, or null if none is determined.
   */
  static camera(
    objects: readonly SceneEntity[],
    current: Camera | null | undefined,
    editorCamera: Camera,
    running: boolean,
  ): Camera | null {
    return GameCamera.pick(objects, current === editorCamera ? null : current, running);
  }

  /**
   * Marks `camera` as the scene's main camera and unmarks the others.
   *
   * @param objects The array of scene entities containing cameras.
   * @param camera The specific camera instance to set as main.
   */
  static makeMainCamera(objects: readonly SceneEntity[], camera: Camera): void {
    for (const entity of objects) {
      if (entity instanceof Camera) entity.isMain = entity === camera;
    }
  }

  /**
   * The largest box of `ratio` (width / height) that fits in `width` × `height`,
   * in whole pixels; the whole area for 0 (Free).
   *
   * @param width The total available width.
   * @param height The total available height.
   * @param ratio The desired aspect ratio (width / height).
   * @returns An object containing the calculated width and height in pixels.
   */
  static fitAspect(width: number, height: number, ratio: number): { width: number; height: number } {
    if (!(ratio > 0) || width <= 0 || height <= 0) return { width, height };
    if (width / height > ratio) return { width: Math.max(1, Math.round(height * ratio)), height };
    return { width, height: Math.max(1, Math.round(width / ratio)) };
  }

  /**
   * Reads the currently saved game aspect ratio from local storage.
   * Defaults to 'free' if no value is found or if the stored value is invalid.
   *
   * @returns The stored GameAspectId, or 'free'.
   */
  static readAspect(): GameAspectId {
    try {
      const v = localStorage.getItem(ASPECT_KEY);
      return GAME_ASPECTS.some((a) => a.id === v) ? (v as GameAspectId) : 'free';
    } catch {
      return 'free';
    }
  }

  /**
   * Stores the specified game aspect ratio ID into local storage.
   *
   * @param id The GameAspectId to save.
   */
  static storeAspect(id: GameAspectId): void {
    try { localStorage.setItem(ASPECT_KEY, id); } catch { /* private window */ }
  }
}

/** The Game view's screen shapes: Free fills the viewport, the others letterbox. */
export const GAME_ASPECTS = [
  { id: 'free', get label() { return tr('game_aspects.free'); }, ratio: 0 },
  { id: '16:9', label: '16:9', ratio: 16 / 9 },
  { id: '16:10', label: '16:10', ratio: 16 / 10 },
  { id: '4:3', label: '4:3', ratio: 4 / 3 },
  { id: '1:1', label: '1:1', ratio: 1 },
  { id: '9:16', get label() { return tr('game_aspects.portrait'); }, ratio: 9 / 16 },
] as const;
export type GameAspectId = (typeof GAME_ASPECTS)[number]['id'];

const ASPECT_KEY = 'omega.gameAspect';

