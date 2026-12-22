import type { AssetResponse } from 'src/app/api/models/omega-api.models';
import type { GameScene } from './game-format';

/** What the build needs to know of a project file. */
export type BuildAsset = Pick<AssetResponse, 'id' | 'filename' | 'virtualPath' | 'assetType' | 'sha256' | 'sizeBytes' | 'missing'>;

/** Which files of a project go in its game. */
export class GameAssets {
  /**
   * A file's path without the leading slash.
   * @param asset The file.
   */
  static path(asset: Pick<BuildAsset, 'virtualPath'>): string {
    return asset.virtualPath.replace(/^\/+/, '');
  }

  /**
   * A file name's extension in lower case, without the dot.
   * @param path The file's name or path.
   */
  static extension(path: string): string {
    return /\.([^./]+)$/.exec(path)?.[1].toLowerCase() ?? '';
  }

  /**
   * Whether a file is only for the editor: scripts' sources, recipes, and what the editor writes under Build/.
   * @param asset The file.
   */
  static isEditorOnly(asset: Pick<BuildAsset, 'virtualPath'>): boolean {
    const path = GameAssets.path(asset);
    return SOURCE_EXTENSIONS.has(GameAssets.extension(path)) || /^(Build|Scripts)\//.test(path);
  }

  /**
   * Whether a file is a scene.
   * @param asset The file.
   */
  static isScene(asset: Pick<BuildAsset, 'assetType'>): boolean {
    return asset.assetType === 'scene';
  }

  /**
   * The names `Scenes.load` takes: the scenes' file names without `.scene`. Scenes
   * with the same name in different folders go by their path instead (`World 1/Intro`).
   * @param scenes The scene files.
   */
  static scenes(scenes: readonly Pick<BuildAsset, 'id' | 'virtualPath'>[]): GameScene[] {
    const named = scenes.map((s) => {
      const path = GameAssets.path(s).replace(/\.scene$/i, '');
      return { id: s.id, path, name: path.slice(path.lastIndexOf('/') + 1) };
    });
    const count = new Map<string, number>();
    for (const { name } of named) count.set(name, (count.get(name) ?? 0) + 1);
    return named.map(({ id, path, name }) => ({ id, name: count.get(name)! > 1 ? path.replace(/^Scenes\//, '') : name }));
  }
}

/** Recipes the editor bakes into other files, and what goes in game.json: no game reads them. */
const SOURCE_EXTENSIONS = new Set(['ts', 'prop', 'relief', 'quality', 'project']);

