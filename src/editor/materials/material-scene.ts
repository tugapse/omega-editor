/**
 * @fileoverview Material files on the scene's objects: giving one to a mesh,
 * and making a material of one object a file the others can share.
 */
import { ColorMaterial, MaterialAssets, MeshRendererBehaviour, Scene, SceneEntity } from 'omega-game-engine';
import { HistoryEntry } from '@editor/scene/history/scene-history.service';
import { renderersOf } from './material-files.service';

/**
 * Draws an entity's mesh with a material file.
 * @param label What the history shows.
 * @returns The undo step, or null when the entity has no mesh.
 */
export async function applyMaterialAsset(entity: SceneEntity, uri: string, label: string): Promise<HistoryEntry | null> {
  const renderer = entity.getBehaviour(MeshRendererBehaviour);
  if (!renderer?.mesh?.meshData) return null;
  const before = renderer.shader!;
  await renderer.useMaterialAsset(uri);
  return {
    label,
    undo: () => renderer.useShader(before),
    redo: async () => { await renderer.useMaterialAsset(uri); },
  };
}

/**
 * Every renderer drawing with this material (one of its own, saved as a file
 * just now) draws with the file from now on.
 * @returns The renderers changed.
 */
export async function shareMaterial(scene: Scene | undefined, material: ColorMaterial, uri: string): Promise<MeshRendererBehaviour[]> {
  const using = renderersOf(scene).filter((r) => r.shader?.material === material);
  for (const renderer of using) await renderer.useMaterialAsset(uri);
  return using;
}

/**
 * Gives a renderer drawing with a material file a copy of the material of its
 * own: what changes on it stays on this object. A graph's material keeps its
 * graph. Undoable.
 * @param label What the history shows.
 */
export async function instanceMaterial(gl: WebGL2RenderingContext, renderer: MeshRendererBehaviour, label: string): Promise<HistoryEntry> {
  const before = renderer.shader!;
  const shared = before.material as ColorMaterial;
  const uri = shared.assetUri;
  const copy = await MaterialAssets.parse(MaterialAssets.text(shared), '');
  const shader = await MaterialAssets.shaderFor(gl, copy, before.toJsonObject());
  renderer.useShader(shader);
  return {
    label,
    undo: async () => { await renderer.useMaterialAsset(uri, before.toJsonObject()); },
    redo: () => renderer.useShader(shader),
  };
}
