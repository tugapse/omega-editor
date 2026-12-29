import { PackageScripts } from 'src/editor/assets/packages/package-scripts';
import { ScriptMetadataSource } from 'src/code-editor/script-metadata-source';
import { ScriptPaths } from 'src/code-editor/script-paths';

/** Which scripts a game takes: all of the project's own, and only what it uses of its packages. */
export class UsedScripts {
  /**
   * The scripts of a game. One of a package goes when a file of the game has its behaviour, or when
   * a script of the game imports it or says its name.
   * @param files Every script of the project, by path as ScriptPaths has it.
   * @param names The class names in the game's scenes and prefabs.
   */
  static of(files: ReadonlyMap<string, string>, names: ReadonlySet<string>): Map<string, string> {
    const all = new Map(files);
    const packaged = [...files].filter(([path]) => ScriptPaths.isOfPackage(path));
    const byName = [...PackageScripts.byClassName(new Map(packaged))];
    const used = new Set<string>();
    const queue = [...files.keys()].filter((path) => !ScriptPaths.isOfPackage(path));
    // The name it is registered with is only known when it runs.
    queue.push(...packaged.filter(([, source]) => ScriptMetadataSource.read(source).kind === 'code').map(([path]) => path));
    queue.push(...byName.filter(([name]) => names.has(name)).map(([, path]) => path));

    for (let path = queue.pop(); path !== undefined; path = queue.pop()) {
      if (used.has(path)) continue;
      used.add(path);
      const source = files.get(path)!;
      queue.push(...PackageScripts.imports(source, path, all));
      queue.push(...byName.filter(([name]) => ['"', "'", '`'].some((q) => source.includes(q + name + q))).map(([, found]) => found));
    }
    return new Map([...files].filter(([path]) => used.has(path)));
  }
}
