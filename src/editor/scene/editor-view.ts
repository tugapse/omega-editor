import { vec3 } from 'gl-matrix';
import { RendererBehaviour, Scene, SkyboxRenderer, TerrainBehaviour } from 'omega-game-engine';

/**
 * Where the editor's camera looks from in a scene, so reopening the scene
 * puts you back where you were. Saved in the scene file (`editorView`) and,
 * per browser, when you leave the scene without saving.
 */
export interface EditorView {
  position: [number, number, number];
  /** Unit view direction. */
  forward: [number, number, number];
  /** ISO-8601, to pick the newer of the scene's and the browser's. */
  at: string;
}

const STORAGE_PREFIX = 'omega.editorView.';

export function isEditorView(value: unknown): value is EditorView {
  const v = value as EditorView;
  const triple = (a: unknown) => Array.isArray(a) && a.length === 3 && a.every((n) => typeof n === 'number' && Number.isFinite(n));
  return !!v && triple(v.position) && triple(v.forward) && typeof v.at === 'string' && Math.hypot(...v.forward) > 1e-6;
}

export function makeView(position: ArrayLike<number>, forward: ArrayLike<number>, now = new Date()): EditorView {
  const f = vec3.normalize(vec3.create(), [forward[0], forward[1], forward[2]]);
  return { position: [position[0], position[1], position[2]], forward: [f[0], f[1], f[2]], at: now.toISOString() };
}

/** The newer of two views (either may be missing or invalid). */
export function newerView(a: unknown, b: unknown): EditorView | null {
  const va = isEditorView(a) ? a : null;
  const vb = isEditorView(b) ? b : null;
  if (!va || !vb) return va ?? vb;
  return va.at >= vb.at ? va : vb;
}

export function readStoredView(sceneId: string): EditorView | null {
  try {
    const v = JSON.parse(localStorage.getItem(STORAGE_PREFIX + sceneId) ?? 'null');
    return isEditorView(v) ? v : null;
  } catch {
    return null;
  }
}

export function storeView(sceneId: string, view: EditorView): void {
  try {
    localStorage.setItem(STORAGE_PREFIX + sceneId, JSON.stringify(view));
  } catch {
    /* not remembered */
  }
}

/**
 * A sphere around everything the scene draws (terrains included, not the
 * sky), or null when nothing has bounds.
 */
export function sceneBounds(scene: Scene): { center: vec3; radius: number } | null {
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

/** Framing a big world whole makes it tiny: a first view covers at most this radius (m). */
export const MAX_FRAME_RADIUS = 150;

/**
 * What a first view looks at: the middle of what the scene draws, or, over a
 * terrain, the ground there (the middle of a mountain range is in the air).
 */
export function frameTarget(scene: Scene, center: vec3): vec3 {
  for (const entity of scene.objects) {
    const terrain = entity.getBehaviour(TerrainBehaviour);
    const ground = terrain?.heightAt(center[0], center[2]);
    if (ground !== undefined && Number.isFinite(ground)) return vec3.fromValues(center[0], ground, center[2]);
  }
  return vec3.clone(center);
}

/** Looking at the scene from the front and above (about 30° down). */
export const FRAME_DIRECTION: [number, number, number] = [0, -0.5, -0.866];
