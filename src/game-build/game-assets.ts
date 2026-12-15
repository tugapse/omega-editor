import type { AssetResponse } from 'src/app/api/models/omega-api.models';
import type { GameScene } from './game-format';

/** What the build needs to know of a project file. */
export type BuildAsset = Pick<AssetResponse, 'id' | 'filename' | 'virtualPath' | 'assetType' | 'sha256' | 'sizeBytes' | 'missing'>;

/**
 * A file's path without the leading slash.
 * @param asset The file.
 */
export function pathOf(asset: Pick<BuildAsset, 'virtualPath'>): string {
  return asset.virtualPath.replace(/^\/+/, '');
}

/**
 * A file name's extension in lower case, without the dot.
 * @param path The file's name or path.
 */
export function extensionOf(path: string): string {
  return /\.([^./]+)$/.exec(path)?.[1].toLowerCase() ?? '';
}

/** Recipes the editor bakes into other files: no game reads them. */
const SOURCE_EXTENSIONS = new Set(['ts', 'prop', 'relief']);

/**
 * Whether a file is only for the editor: scripts' sources, recipes, and what the editor writes under Build/.
 * @param asset The file.
 */
export function isEditorOnly(asset: Pick<BuildAsset, 'virtualPath'>): boolean {
  const path = pathOf(asset);
  return SOURCE_EXTENSIONS.has(extensionOf(path)) || /^(Build|Scripts)\//.test(path);
}

/**
 * Whether a file is a scene.
 * @param asset The file.
 */
export function isScene(asset: Pick<BuildAsset, 'assetType'>): boolean {
  return asset.assetType === 'scene';
}

/**
 * The names `Scenes.load` takes: the scenes' file names without `.scene`. Scenes
 * with the same name in different folders go by their path instead (`World 1/Intro`).
 * @param scenes The scene files.
 */
export function gameScenes(scenes: readonly Pick<BuildAsset, 'id' | 'virtualPath'>[]): GameScene[] {
  const named = scenes.map((s) => {
    const path = pathOf(s).replace(/\.scene$/i, '');
    return { id: s.id, path, name: path.slice(path.lastIndexOf('/') + 1) };
  });
  const count = new Map<string, number>();
  for (const { name } of named) count.set(name, (count.get(name) ?? 0) + 1);
  return named.map(({ id, path, name }) => ({ id, name: count.get(name)! > 1 ? path.replace(/^Scenes\//, '') : name }));
}
