import { type Message, type Plugin } from 'esbuild-wasm';
import { BundleProblem } from './browser-compiler.service';
import { ScriptPaths } from './script-paths';
import { scoped } from '../i18n/i18n';

const tr = scoped('code_editor.browser_compiler');

export const ENGINE_MODULE = 'omega-game-engine';

export const NS_SCRIPTS = 'omega-scripts';

export const NS_ENGINE = 'omega-engine-global';

/** The esbuild side of compiling a project's scripts: where modules come from and how problems are told. */
export class ScriptBundling {
  /**
   * Names the engine exports, read from the global the editor sets in main.ts.
   * @returns An array of strings representing the names of exported functions/variables from the game engine.
   */
  static engineExportNames(): string[] {
    const engine = (window as any)[ENGINE_MODULE] ?? {};
    return Object.keys(engine).filter((k) => k !== 'default' && /^[A-Za-z_$][\w$]*$/.test(k));
  }

  /**
   * Resolves a script path relative to an importer, checking for common extensions and index files.
   * @param files A Map containing all available script contents.
   * @param importer The path of the file performing the import.
   * @param spec The requested module specifier (e.g., './Player').
   * @returns The fully resolved path string if found, or null otherwise.
   */
  static resolve(files: Map<string, string>, importer: string, spec: string): string | null {
    // From the project's root, so scripts and packages can import each other.
    const from = ScriptPaths.toVirtual(importer), base = from.slice(0, from.lastIndexOf('/') + 1);
    const parts: string[] = [];
    for (const segment of (base + spec).split('/')) {
      if (segment === '' || segment === '.') continue;
      if (segment === '..') {
        if (parts.length === 0) return null;
        parts.pop();
      } else {
        parts.push(segment);
      }
    }
    const path = ScriptPaths.fromVirtual(parts.join('/'));
    for (const candidate of [path, `${path}.ts`, `${path}.js`, `${path}/index.ts`]) {
      if (files.has(candidate)) return candidate;
    }
    return null;
  }

  /**
   * Creates the esbuild plugin responsible for handling script resolution and loading from the provided file map.
   * @param files A Map containing all script contents.
   * @returns An esbuild Plugin object.
   */
  static scriptsPlugin(files: Map<string, string>): Plugin {
    return {
      name: 'omega-scripts',
      setup(build) {
        build.onResolve({ filter: /.*/ }, (args) => {
          if (args.path === ENGINE_MODULE) return undefined;
          if (args.kind === 'entry-point') {
            return files.has(args.path) ? { path: args.path, namespace: NS_SCRIPTS } : { errors: [{ text: tr('error.missing_entry_script', { path: args.path }) }] };
          }
          if (!args.path.startsWith('.')) {
            return { errors: [{ text: tr('error.unsupported_import', { path: args.path, ENGINE_MODULE: ENGINE_MODULE }) }] };
          }
          const resolved = ScriptBundling.resolve(files, args.importer, args.path);
          return resolved ? { path: resolved, namespace: NS_SCRIPTS } : { errors: [{ text: tr('error.script_not_found', { path: args.path }) }] };
        });
        build.onLoad({ filter: /.*/, namespace: NS_SCRIPTS }, (args) => ({
          contents: files.get(args.path)!,
          loader: args.path.endsWith('.js') ? 'js' : 'ts',
        }));
      },
    };
  }

  /**
   * Creates the esbuild plugin responsible for mocking imports of 'omega-game-engine' to read from the global window object.
   * @param exportNames An array of names of exports available on the global engine object.
   * @returns An esbuild Plugin object.
   */
  static enginePlugin(exportNames: string[]): Plugin {
    return {
      name: 'omega-engine-global',
      setup(build) {
        build.onResolve({ filter: /^omega-game-engine$/ }, (args) => ({ path: args.path, namespace: NS_ENGINE }));
        build.onLoad({ filter: /.*/, namespace: NS_ENGINE }, () => ({
          contents: `const g = window['${ENGINE_MODULE}'];
if (!g) console.error("'${ENGINE_MODULE}' is missing on window.");
${exportNames.map((k) => `export const ${k} = g['${k}'];`).join('\n')}
export default g;`,
          loader: 'js',
        }));
      },
    };
  }

  /**
   * Converts an esbuild Message object into the standardized BundleProblem interface.
   * @param message The message object from esbuild.
   * @returns A BundleProblem object.
   */
  static problem(message: Message): BundleProblem {
    return {
      path: ScriptBundling.scriptPath(message.location?.file),
      line: message.location?.line ?? 1,
      column: (message.location?.column ?? 0) + 1,
      text: message.text,
    };
  }

  /** The script's own path: esbuild puts the plugin's namespace before it (`omega-scripts:Player.ts`). */
  private static scriptPath(file: string | undefined): string | null {
    if (!file) return null;
    const prefix = `${NS_SCRIPTS}:`;
    return file.startsWith(prefix) ? file.slice(prefix.length) : file;
  }
}
