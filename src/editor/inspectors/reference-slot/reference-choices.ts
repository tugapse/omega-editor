import type { InspectorReference, SceneEntity } from 'omega-game-engine';

/** One thing a reference field can be given: an entity of the scene, or a prefab. */
export interface ReferenceChoice {
  /** The entity's id, or the prefab's asset id. */
  id: string;
  name: string;
  /** Where it is: the entity's parents, or the prefab's folder. */
  where: string;
  /** What the field gets: the entity, or the prefab's address. */
  value: SceneEntity | string;
}

/** An asset as the project's list gives it. */
export interface ListedAsset {
  id: string;
  filename: string;
  virtualPath?: string;
  assetType?: string;
}

const PREFIX = 'asset://';

/** What a reference field can be given, and how it is shown. Pure. */
export class ReferenceChoices {
  /** A prefab's address, as a `@prefab` field holds it. */
  static prefabUri(id: string): string {
    return PREFIX + id;
  }

  /** The asset id in a prefab's address, or null when it is not one. */
  static assetId(uri: string | null | undefined): string | null {
    return uri?.startsWith(PREFIX) ? uri.slice(PREFIX.length).split('#')[0] : null;
  }

  /** Whether an asset is a prefab. */
  static isPrefab(asset: Pick<ListedAsset, 'filename' | 'assetType'>): boolean {
    return asset.assetType === 'prefab' || asset.filename.toLowerCase().endsWith('.prefab');
  }

  /** Whether an entity can go in the field: it has the behaviour the field asks for. */
  static fits(reference: InspectorReference, entity: SceneEntity): boolean {
    if (entity.transient) return false;
    return !reference.behaviour || entity.behaviours.some((b) => b.className === reference.behaviour);
  }

  /** The scene's entities the field takes, in the scene's order. */
  static entities(objects: readonly SceneEntity[], reference: InspectorReference): ReferenceChoice[] {
    return objects
      .filter((e) => ReferenceChoices.fits(reference, e))
      .map((e) => ({ id: e.uuid, name: e.name || '—', where: ReferenceChoices.parentsOf(e), value: e }));
  }

  /** The project's prefabs, by name. */
  static prefabs(assets: readonly ListedAsset[]): ReferenceChoice[] {
    return assets
      .filter((a) => ReferenceChoices.isPrefab(a))
      .map((a) => ({
        id: a.id,
        name: a.filename.replace(/\.prefab$/i, ''),
        where: ReferenceChoices.folderOf(a.virtualPath ?? ''),
        value: ReferenceChoices.prefabUri(a.id),
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  /** Those whose name or place has every word of the search in it. */
  static filter(choices: readonly ReferenceChoice[], search: string): ReferenceChoice[] {
    const words = search.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [...choices];
    return choices.filter((c) => {
      const text = `${c.name} ${c.where}`.toLowerCase();
      return words.every((w) => text.includes(w));
    });
  }

  /** "Race / Garage": the names of an entity's parents, the farthest first. */
  static parentsOf(entity: SceneEntity): string {
    const names: string[] = [];
    for (let t = entity.transform.parent; t; t = t.parent) {
      if (t.parentEntity) names.unshift(t.parentEntity.name);
    }
    return names.join(' / ');
  }

  /** The folder of a file's path, without the file. */
  static folderOf(path: string): string {
    const parts = path.split('/').filter(Boolean);
    parts.pop();
    return parts.join('/');
  }
}
