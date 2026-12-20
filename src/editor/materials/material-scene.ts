/**
 * @fileoverview Material files on the scene's objects: giving one to a mesh,
 * and making a material of one object a file the others can share.
 */
import { ColorMaterial, MeshRendererBehaviour, Scene, SceneEntity } from 'omega-game-engine';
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
