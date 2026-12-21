/**
 * @fileoverview Files the editor writes for the engine beside one of its own:
 * a shader graph's compiled `.shader.json`, a prop's baked `.prop.bin`, a
 * relief's `.relief.bin`. The explorer shows only the editor's file; the
 * engine's goes with it when it is deleted, restored, renamed or moved.
 */
import { AssetPaths } from './asset-paths';

/** How each kind names its engine file, by the editor file's extension. */
const RULES: Record<string, (name: string) => string> = {
  shadergraph: (name) => name.replace(/\.shadergraph$/i, '') + '.shader.json',
  prop: (name) => `${name}.bin`,
  relief: (name) => `${name}.bin`,
};

/** A file as these rules need it. */
export interface CompanionFile {
  id: string;
  name: string;
  /** Its folder ('' for the root). */
  folder: string;
}

export class AssetCompanions {
  /** The name of the engine file of an editor file, or null when it has none. */
  static nameFor(name: string): string | null {
    const rule = RULES[AssetPaths.extension(name).toLowerCase()];
    return rule ? rule(name) : null;
  }

  /** The engine files of some editor files, among a list. */
  static of<T extends CompanionFile>(sources: readonly CompanionFile[], files: readonly T[]): T[] {
    const wanted = new Set(sources.flatMap((s) => {
      const name = AssetCompanions.nameFor(s.name);
      return name ? [AssetCompanions.key(s.folder, name)] : [];
    }));
    return files.filter((f) => wanted.has(AssetCompanions.key(f.folder, f.name)));
  }

  /** The ids of the files of a list that are another one's engine file there (the ones not to show). */
  static hidden(files: readonly CompanionFile[]): Set<string> {
    return new Set(AssetCompanions.of(files, files).map((f) => f.id));
  }

  private static key(folder: string, name: string): string {
    return `${folder}/${name}`.toLowerCase();
  }
}
