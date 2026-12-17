import { vec3 } from 'gl-matrix';
import { RendererBehaviour, Scene, SkyboxRenderer, TerrainBehaviour } from 'omega-game-engine';

/**
 * Defines the state of the editor's camera within a scene, used for persistence.
 * This structure holds the camera's position, viewing direction, and a timestamp
 * to resolve conflicts between saved and current view states.
 */
export interface EditorView {
  /** The camera's position in world space. */
  position: [number, number, number];
  /** Unit view direction vector. */
  forward: [number, number, number];
  /** ISO-8601 timestamp used to determine which view is newer. */
  at: string;
}

const STORAGE_PREFIX = 'omega.editorView.';

/** The editor camera's views: checked, kept and compared. */
export class EditorViews {
  /**
   * Checks if the provided value conforms to the EditorView interface structure.
   * @param value The value to validate.
   * @returns True if the value is a valid EditorView, false otherwise.
   */
  static isView(value: unknown): value is EditorView {
    const v = value as EditorView;
    const triple = (a: unknown) => Array.isArray(a) && a.length === 3 && a.every((n) => typeof n === 'number' && Number.isFinite(n));
    return !!v && triple(v.position) && triple(v.forward) && typeof v.at === 'string' && Math.hypot(...v.forward) > 1e-6;
  }

  /**
   * Creates a new EditorView instance from raw position and forward vectors.
   * Normalizes the forward vector upon creation.
   * @param position An array-like structure containing [x, y, z] for the camera position.
   * @param forward An array-like structure containing [x, y, z] for the camera direction.
   * @param now The current Date object to use for the 'at' timestamp (defaults to new Date()).
   * @returns A fully constructed EditorView object.
   */
  static create(position: ArrayLike<number>, forward: ArrayLike<number>, now = new Date()): EditorView {
    const f = vec3.normalize(vec3.create(), [forward[0], forward[1], forward[2]]);
    return { position: [position[0], position[1], position[2]], forward: [f[0], f[1], f[2]], at: now.toISOString() };
  }

  /**
   * Determines the newer of two potential EditorView objects.
   * If one or both inputs are invalid, it returns the valid one, or null if both are invalid.
   * @param a The first potential view.
   * @param b The second potential view.
   * @returns The newer EditorView, or null if neither is valid.
   */
  static newer(a: unknown, b: unknown): EditorView | null {
    const va = EditorViews.isView(a) ? a : null;
    const vb = EditorViews.isView(b) ? b : null;
    if (!va || !vb) return va ?? vb;
    return va.at >= vb.at ? va : vb;
  }

  /**
   * Reads the stored EditorView for a specific scene ID from localStorage.
   * @param sceneId The unique identifier for the scene.
   * @returns The stored EditorView, or null if not found or invalid.
   */
  static read(sceneId: string): EditorView | null {
    try {
      const v = JSON.parse(localStorage.getItem(STORAGE_PREFIX + sceneId) ?? 'null');
      return EditorViews.isView(v) ? v : null;
    } catch {
      return null;
    }
  }

  /**
   * Stores the given EditorView into localStorage associated with a scene ID.
   * @param sceneId The unique identifier for the scene.
   * @param view The EditorView object to save.
   */
  static store(sceneId: string, view: EditorView): void {
    try {
      localStorage.setItem(STORAGE_PREFIX + sceneId, JSON.stringify(view));
    } catch {
      /* not remembered */
    }
  }

  /**
   * Calculates the bounding sphere that encompasses all drawn objects in a scene.
   * This excludes the skybox renderer.
   * @param scene The scene object to analyze.
   * @returns An object containing the center (vec3) and radius (number) of the bounding sphere, or null if no objects have bounds.
   */
  static sceneBounds(scene: Scene): { center: vec3; radius: number } | null {
    const sphere = { center: vec3.create(), radius: 0 };
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    let any = false;
    for (const entity of scene.objects) {
      const renderer = entity.getBehaviour(RendererBehaviour);
      if (!renderer || renderer instanceof SkyboxRenderer) continue;
      if (!renderer.worldBounds(sphere) || !Number.isFinite(sphere.radius)) continue;
      any = true;
      for (let k = 0; k < 3; k++) {
        min[k] = Math.min(min[k], sphere.center[k] - sphere.radius);
        max[k] = Math.max(max[k], sphere.center[k] + sphere.radius);
      }
    }
    if (!any) return null;
    const center = vec3.fromValues((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2);
    const radius = Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 2;
    return { center, radius };
  }

  /**
   * Determines the appropriate target point for the initial camera view.
   * It prioritizes finding the ground level beneath the center point if terrain is present.
   * @param scene The scene object containing objects and terrain.
   * @param center The world coordinates to check for the target.
   * @returns The calculated target position (vec3).
   */
  static frameTarget(scene: Scene, center: vec3): vec3 {
    for (const entity of scene.objects) {
      const terrain = entity.getBehaviour(TerrainBehaviour);
      const ground = terrain?.heightAt(center[0], center[2]);
      if (ground !== undefined && Number.isFinite(ground)) return vec3.fromValues(center[0], ground, center[2]);
    }
    return vec3.clone(center);
  }
}

/** Framing a big world whole makes it tiny: a first view covers at most this radius (m). */
export const MAX_FRAME_RADIUS = 150;

/** Looking at the scene from the front and above (about 30° down). */
export const FRAME_DIRECTION: [number, number, number] = [0, -0.5, -0.866];