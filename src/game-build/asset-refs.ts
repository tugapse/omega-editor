/** `asset://<id>`, also with the slashes escaped (`asset:\/\/<id>`), as some JSON writers leave them. */
const ASSET_REF = /asset:(?:\/\/|\\\/\\\/)([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/gi;

/** References to assets inside files. */
export class AssetRefs {
  /**
   * The ids of every asset a text refers to, each once, in the order they appear.
   * @param text A scene, prefab, material or script.
   */
  static of(text: string): string[] {
    const ids = new Set<string>();
    for (const match of text.matchAll(ASSET_REF)) ids.add(match[1].toLowerCase());
    return [...ids];
  }

  /**
   * A scene or prefab as the game needs it: without what only the editor reads
   * (the editor camera's place, the model a prefab was imported from) and without indentation.
   * Texts that are not JSON objects come back as they are.
   * @param text The file's text.
   */
  static stripEditorData(text: string): string {
    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch {
      return text;
    }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return text;
    const json = data as Record<string, unknown>;
    delete json['editorView'];
    if (json['type'] === 'Prefab') delete json['source'];
    return JSON.stringify(json);
  }
}

