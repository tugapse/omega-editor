import { BuildAsset, GameAssets } from './game-assets';
import { AssetRefs } from './asset-refs';

/** Files that can refer to others. */
const TEXT_EXTENSIONS = new Set(['scene', 'prefab', 'mat', 'json']);

/** A reference to a file the project no longer has. */
export interface MissingAsset {
  id: string;
  /** The file that refers to it. */
  usedBy: string;
}

export interface AssetClosure {
  assets: BuildAsset[];
  /** The text of those that are text, ready for the game. */
  texts: Map<string, string>;
  missing: MissingAsset[];
}

/** Finds every file a game needs. */
export class AssetClosure {
  /**
   * Every file a game needs: those it starts from, those they refer to, and so on.
   * @param roots The files to start from: scenes, files always included.
   * @param scripts The compiled scripts (they can name files too), or null.
   * @param assets The project's files.
   * @param read Reads a text file.
   * @param onFile Called before each text file is read, with its path.
   */
  static async collect(
    roots: readonly string[],
    scripts: string | null,
    assets: readonly BuildAsset[],
    read: (asset: BuildAsset) => Promise<string>,
    onFile?: (path: string) => void,
  ): Promise<AssetClosure> {
    const byId = new Map(assets.map((a) => [a.id.toLowerCase(), a]));
    const found = new Map<string, BuildAsset>();
    const texts = new Map<string, string>();
    const missing: MissingAsset[] = [];
    const queue: BuildAsset[] = [];

    const add = (id: string, usedBy: string) => {
      const asset = byId.get(id);
      if (!asset || asset.missing) {
        if (!missing.some((m) => m.id === id && m.usedBy === usedBy)) missing.push({ id, usedBy });
      } else if (!found.has(id) && !GameAssets.isEditorOnly(asset)) {
        found.set(id, asset);
        queue.push(asset);
      }
    };

    // A chosen file that is gone has no other file to blame.
    for (const id of roots) add(id.toLowerCase(), '');
    for (const id of scripts ? AssetRefs.of(scripts) : []) add(id, 'Scripts/');

    for (let asset = queue.shift(); asset; asset = queue.shift()) {
      if (!TEXT_EXTENSIONS.has(GameAssets.extension(asset.filename))) continue;
      onFile?.(asset.virtualPath);
      const text = AssetRefs.stripEditorData(await read(asset));
      texts.set(asset.id, text);
      for (const id of AssetRefs.of(text)) add(id, asset.virtualPath);
    }
    return { assets: [...found.values()], texts, missing };
  }

  /**
   * Whether a scene has an entity of the engine's Camera class. A script can still make one when the game starts.
   * @param text The scene's text.
   */
  static hasCamera(text: string): boolean {
    const objects = (JSON.parse(text) as { objects?: { className?: string; active?: boolean }[] }).objects ?? [];
    return objects.some((o) => o.className === 'Camera' && o.active !== false);
  }
}

