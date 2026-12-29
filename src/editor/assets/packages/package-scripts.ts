import { ScriptBundling } from 'src/code-editor/script-bundling';
import { ScriptMetadataSource } from 'src/code-editor/script-metadata-source';
import { ScriptPaths } from 'src/code-editor/script-paths';

/** `import … from './x'`, `export … from '../x'`, `import './x'` and `import('./x')`. */
const IMPORT = /\b(?:from|import)\s*\(?\s*(['"])(\.[^'"\n]*)\1/g;

const CLASS_NAME = /"className"\s*:\s*"([^"]+)"/g;

/** What scripts need, and which script a scene's behaviour is. */
export class PackageScripts {
  /**
   * The scripts a script imports.
   * @param source Its code.
   * @param path Its path, relative to Scripts/.
   * @param all Every script of the project, by path relative to Scripts/.
   */
  static imports(source: string, path: string, all: Map<string, string>): string[] {
    const found = [...source.matchAll(IMPORT)].map((match) => ScriptBundling.resolve(all, path, match[2]));
    return [...new Set(found.filter((resolved) => resolved !== null))];
  }

  /**
   * The class names a scene or prefab has saved: the engine's and the project's.
   * @param text The scene's text.
   */
  static classNames(text: string): Set<string> {
    return new Set([...text.matchAll(CLASS_NAME)].map((match) => match[1]));
  }

  /**
   * Which script registers each class name.
   * @param all Every script of the project, by path relative to Scripts/.
   */
  static byClassName(all: ReadonlyMap<string, string>): Map<string, string> {
    const names = new Map<string, string>();
    for (const [path, source] of all) {
      const state = ScriptMetadataSource.read(source);
      if (state.kind === 'none') continue;
      names.set(state.className, path);
      if (state.kind === 'ready') names.set(state.metadata.name, path);
    }
    return names;
  }

  /** The script's path as ScriptPaths has it, or null for another file. */
  static pathOf(virtualPath: string): string | null {
    return ScriptPaths.isScript({ virtualPath }) ? ScriptPaths.fromVirtual(virtualPath) : null;
  }
}
